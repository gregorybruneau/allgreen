// The Allgreen desktop app: runs `allgreen app` in Node and shows it in a window.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod sidecar;

use std::fs::File;
use std::io::{BufRead, BufReader, Read, Write};
use std::path::PathBuf;
use std::process::{Child, ChildStdin};
use std::sync::{mpsc, Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use sidecar::{hash_encode, is_app_origin, node_command, parse_ready, Tail};
use tauri::webview::NewWindowResponse;
use tauri::{AppHandle, Manager, RunEvent, Url, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

const START_TIMEOUT: Duration = Duration::from_secs(30);
const QUIT_TIMEOUT: Duration = Duration::from_secs(10);
const SMOKE_TIMEOUT: Duration = Duration::from_secs(60);
const NOT_WEB: &str = "only http and https links open outside the app";
const WINDOW: &str = "main";

#[derive(Default)]
struct Server {
    child: Option<Child>,
    stdin: Option<ChildStdin>,
    /// `http://127.0.0.1:<port>` once the server is ready.
    origin: Option<String>,
    /// Bumped on every start and stop, so a server that is gone is not reported twice.
    generation: u64,
}

#[derive(Default)]
struct Shell {
    server: Mutex<Server>,
    tail: Arc<Mutex<Tail>>,
}

fn smoke() -> bool {
    std::env::var_os("ALLGREEN_SMOKE").is_some_and(|v| v == "1")
}

/// The local page: "starting", or the failure carried in its fragment.
fn local_page() -> Url {
    let url = if cfg!(windows) {
        "http://tauri.localhost/index.html"
    } else {
        "tauri://localhost/index.html"
    };
    Url::parse(url).expect("static url")
}

fn is_local_page(url: &Url) -> bool {
    url.scheme() == "tauri" || url.host_str() == Some("tauri.localhost")
}

fn data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    // Windows' known folder ignores the variable; reading it first keeps `%LOCALAPPDATA%\Allgreen\data` literal
    let local =
        match std::env::var_os("LOCALAPPDATA").filter(|dir| cfg!(windows) && !dir.is_empty()) {
            Some(dir) => PathBuf::from(dir),
            None => app.path().local_data_dir().map_err(|e| e.to_string())?,
        };
    let dir = local.join("Allgreen");
    // the Windows installer puts the app itself in `%LOCALAPPDATA%\Allgreen`
    Ok(if cfg!(windows) { dir.join("data") } else { dir })
}

fn node_and_main(app: &AppHandle) -> Result<(PathBuf, PathBuf), String> {
    if cfg!(debug_assertions) {
        if let (Some(node), Some(main)) = (
            std::env::var_os("ALLGREEN_NODE"),
            std::env::var_os("ALLGREEN_MAIN"),
        ) {
            return Ok((node.into(), main.into()));
        }
    }
    let resources = app.path().resource_dir().map_err(|e| e.to_string())?;
    let node = resources
        .join("node")
        .join(if cfg!(windows) { "node.exe" } else { "node" });
    let main = resources.join("app/node_modules/allgreen/dist/cli/main.js");
    for file in [&node, &main] {
        if !file.is_file() {
            return Err(format!("missing from the app: {}", file.display()));
        }
    }
    Ok((node, main))
}

/// Starts the server and sends the window to it, or to the local page with the failure.
fn launch(app: &AppHandle) {
    let shell = app.state::<Shell>();
    stop_server(&shell);
    if let Err(message) = start_server(app, &shell) {
        if smoke() {
            eprintln!("smoke: {message}");
            app.exit(1);
            return;
        }
        if let Some(window) = app.get_webview_window(WINDOW) {
            let mut page = local_page();
            page.set_fragment(Some(&hash_encode(&message)));
            let _ = window.navigate(page);
        }
    }
}

fn start_server(app: &AppHandle, shell: &Shell) -> Result<(), String> {
    let (node, main) = node_and_main(app)?;
    let data_dir = data_dir(app)?;
    let logs = data_dir.join("logs");
    std::fs::create_dir_all(&logs).map_err(|e| format!("cannot create {}: {e}", logs.display()))?;
    let mut log = File::create(logs.join("allgreen.log")).map_err(|e| e.to_string())?;

    let mut child = node_command(&node, &main, &data_dir)
        .spawn()
        .map_err(|e| format!("cannot start {}: {e}", node.display()))?;
    let stdout = child.stdout.take().expect("piped stdout");
    let stderr = child.stderr.take().expect("piped stderr");
    let generation = {
        let mut server = shell.server.lock().unwrap();
        server.stdin = child.stdin.take();
        server.child = Some(child);
        server.generation += 1;
        server.generation
    };
    *shell.tail.lock().unwrap() = Tail::default();

    // Node writes only redacted lines to stderr, so they may go to the log and the window as they are
    let tail = shell.tail.clone();
    let stderr_done = thread::spawn(move || {
        for line in lines(stderr) {
            let _ = writeln!(log, "{line}");
            tail.lock().unwrap().push(line);
        }
    });
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        for line in lines(stdout) {
            let _ = tx.send(line);
        }
    });

    let failure = match rx.recv_timeout(START_TIMEOUT) {
        Ok(line) => match parse_ready(&line) {
            Ok(ready) => match Url::parse(&ready.url) {
                Ok(url) => {
                    shell.server.lock().unwrap().origin = Some(url.origin().ascii_serialization());
                    if let Some(window) = app.get_webview_window(WINDOW) {
                        let _ = window.navigate(url);
                    }
                    // stdout closes when the server is gone
                    while rx.recv().is_ok() {}
                    "Allgreen stopped.".to_string()
                }
                Err(e) => e.to_string(),
            },
            Err(e) => e,
        },
        Err(mpsc::RecvTimeoutError::Timeout) => "Allgreen did not start within 30 s.".into(),
        Err(mpsc::RecvTimeoutError::Disconnected) => "Allgreen stopped while starting.".into(),
    };
    if shell.server.lock().unwrap().generation != generation {
        return Ok(()); // stopped on purpose (quit or restart)
    }
    stop_server(shell);
    // shortcut: a browser process still holding stderr would block this join, upgrade if seen
    let _ = stderr_done.join();
    let tail = shell.tail.lock().unwrap().text();
    Err(format!("{failure}\n\n{tail}").trim_end().to_string())
}

/// Lines of a pipe, invalid UTF-8 replaced rather than ending the read.
fn lines(pipe: impl Read) -> impl Iterator<Item = String> {
    BufReader::new(pipe)
        .split(b'\n')
        .map_while(Result::ok)
        .map(|line| {
            let line = String::from_utf8_lossy(&line);
            line.trim_end_matches('\r').to_string()
        })
}

/// Closes Node's stdin, which stops the server; kills the process tree if it is still there after 10 s.
fn stop_server(shell: &Shell) {
    let (child, stdin) = {
        let mut server = shell.server.lock().unwrap();
        server.origin = None;
        server.generation += 1;
        (server.child.take(), server.stdin.take())
    };
    drop(stdin);
    let Some(mut child) = child else { return };
    let deadline = Instant::now() + QUIT_TIMEOUT;
    while Instant::now() < deadline {
        match child.try_wait() {
            Ok(Some(_)) => {
                // its group may outlive it (a worker it did not stop): harmless when empty
                kill_group(&child);
                return;
            }
            Ok(None) => thread::sleep(Duration::from_millis(100)),
            Err(_) => break,
        }
    }
    kill_tree(&mut child);
}

fn kill_tree(child: &mut Child) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let _ = std::process::Command::new("taskkill")
            .args(["/PID", &child.id().to_string(), "/T", "/F"])
            .creation_flags(0x0800_0000)
            .status();
    }
    kill_group(child);
    let _ = child.kill();
    let _ = child.wait();
}

/// Kills the server's process group on Unix (it leads its own, see node_command); nothing on Windows.
#[cfg_attr(not(unix), allow(unused_variables))]
fn kill_group(child: &Child) {
    #[cfg(unix)]
    {
        if let Ok(pid) = libc::pid_t::try_from(child.id()) {
            unsafe { libc::killpg(pid, libc::SIGKILL) };
        }
    }
}

fn open_in_browser(app: &AppHandle, url: &str) -> Result<(), String> {
    let url = Url::parse(url).map_err(|_| NOT_WEB.to_string())?;
    if !matches!(url.scheme(), "http" | "https") {
        return Err(NOT_WEB.into());
    }
    app.opener()
        .open_url(url.as_str(), None::<&str>)
        .map_err(|e| e.to_string())
}

fn is_app_url(app: &AppHandle, url: &Url) -> bool {
    let shell = app.state::<Shell>();
    let server = shell.server.lock().unwrap();
    server
        .origin
        .as_deref()
        .is_some_and(|origin| is_app_origin(url.as_str(), origin))
}

fn on_navigation(app: &AppHandle, url: &Url) -> bool {
    if is_local_page(url) {
        let idle = app.state::<Shell>().server.lock().unwrap().child.is_none();
        if url.query() == Some("retry") && idle {
            let app = app.clone();
            thread::spawn(move || launch(&app));
        }
        return true;
    }
    if is_app_url(app, url) {
        return true;
    }
    let _ = open_in_browser(app, url.as_str());
    false
}

#[tauri::command]
async fn pick_folder(window: WebviewWindow) -> Result<Option<String>, String> {
    let (tx, rx) = mpsc::channel();
    window
        .dialog()
        .file()
        .set_parent(&window)
        .pick_folder(move |folder| {
            let _ = tx.send(folder);
        });
    let folder = tauri::async_runtime::spawn_blocking(move || rx.recv())
        .await
        .map_err(|e| e.to_string())?
        .map_err(|e| e.to_string())?;
    let Some(folder) = folder else {
        return Ok(None);
    };
    let path = folder.into_path().map_err(|e| e.to_string())?;
    path.into_os_string()
        .into_string()
        .map(Some)
        .map_err(|_| "the folder's path is not valid Unicode".to_string())
}

/// An assistant asked the app to show something: the window comes to the front, restored if minimized.
#[tauri::command]
fn bring_to_front(window: WebviewWindow) -> Result<(), String> {
    window.unminimize().map_err(|e| e.to_string())?;
    window.show().map_err(|e| e.to_string())?;
    window.set_focus().map_err(|e| e.to_string())
}

#[tauri::command]
fn open_external(app: AppHandle, url: String) -> Result<(), String> {
    open_in_browser(&app, &url)
}

/// Runs in every page; acts only on the server's pages (http://127.0.0.1).
fn init_script() -> String {
    let script = r#"(() => {
  if (location.protocol !== 'http:' || location.hostname !== '127.0.0.1') return
  const invoke = (cmd, args) => window.__TAURI_INTERNALS__.invoke(cmd, args)
  window.allgreenShell = {
    pickFolder: async () => (await invoke('pick_folder')) ?? undefined,
    bringToFront: () => invoke('bring_to_front'),
  }
  const external = (href) => {
    try {
      const url = new URL(href, location.href)
      const web = url.protocol === 'http:' || url.protocol === 'https:'
      return web && url.origin !== location.origin ? url.href : null
    } catch {
      return null
    }
  }
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    const url = link && external(link.href)
    if (!url) return
    event.preventDefault()
    invoke('open_external', { url })
  }, true)
  const open = window.open
  window.open = (href, ...rest) => {
    const url = href == null ? null : external(String(href))
    if (!url) return open.call(window, href, ...rest)
    invoke('open_external', { url })
    return null
  }
  SMOKE
})()"#;
    // the smoke check proves the page mounted and that the IPC reaches Rust under the remote capability
    let smoke_check = r#"window.addEventListener('load', async () => {
    const mounted = () => document.querySelector('#app')?.childElementCount > 0
    for (let i = 0; i < 150 && !mounted(); i++) await new Promise((r) => setTimeout(r, 200))
    let result = 'smoke-fail: the app did not mount'
    if (mounted() && typeof window.allgreenShell?.pickFolder === 'function') {
      try {
        await invoke('open_external', { url: 'ftp://allgreen.invalid/' })
        result = 'smoke-fail: open_external accepted ftp'
      } catch (e) {
        result = String(e) === NOT_WEB ? 'smoke-ok' : 'smoke-fail: ' + String(e)
      }
    }
    window.__allgreenSmoke = result
  })"#
    .replace("NOT_WEB", &format!("{NOT_WEB:?}"));
    script.replace("SMOKE", if smoke() { smoke_check.as_str() } else { "" })
}

/// Polls the page for the smoke result; exits 0 on success, 1 on failure or after 60 s.
fn watch_smoke(app: AppHandle) {
    let deadline = Instant::now() + SMOKE_TIMEOUT;
    let (tx, rx) = mpsc::channel::<String>();
    while Instant::now() < deadline {
        thread::sleep(Duration::from_millis(500));
        if let Some(window) = app.get_webview_window(WINDOW) {
            let tx = tx.clone();
            let _ = window.eval_with_callback("window.__allgreenSmoke ?? null", move |result| {
                let _ = tx.send(result);
            });
        }
        while let Ok(result) = rx.try_recv() {
            if result.contains("smoke-ok") {
                eprintln!("smoke: ok");
                app.exit(0);
                return;
            }
            if result.contains("smoke-fail") {
                eprintln!("smoke: {result}");
                app.exit(1);
                return;
            }
        }
    }
    let tail = app.state::<Shell>().tail.lock().unwrap().text();
    eprintln!("smoke: no app page after 60 s\n{tail}");
    app.exit(1);
}

fn main() {
    let mut builder = tauri::Builder::default();
    #[cfg(desktop)]
    {
        // first plugin, as its docs ask: a second launch brings the running window forward
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window(WINDOW) {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }));
    }
    let app = builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(Shell::default())
        .invoke_handler(tauri::generate_handler![pick_folder, open_external, bring_to_front])
        .setup(|app| {
            let handle = app.handle().clone();
            let opener = app.handle().clone();
            WebviewWindowBuilder::new(app, WINDOW, WebviewUrl::App("index.html".into()))
                .title("Allgreen")
                .inner_size(1280.0, 860.0)
                .min_inner_size(720.0, 540.0)
                .initialization_script(init_script())
                .on_navigation(move |url| on_navigation(&handle, url))
                .on_new_window(move |url, _features| {
                    if is_app_url(&opener, &url) {
                        return NewWindowResponse::Allow;
                    }
                    let _ = open_in_browser(&opener, url.as_str());
                    NewWindowResponse::Deny
                })
                .build()?;
            let handle = app.handle().clone();
            thread::spawn(move || launch(&handle));
            if smoke() {
                let handle = app.handle().clone();
                thread::spawn(move || watch_smoke(handle));
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("cannot build the Allgreen app");
    let code = app.run_return(|app, event| {
        if let RunEvent::Exit = event {
            stop_server(&app.state::<Shell>());
        }
    });
    std::process::exit(code);
}
