// The parts of the shell that talk to the Node server, kept free of Tauri so `cargo test` runs them alone.

use std::collections::VecDeque;
use std::path::Path;
use std::process::{Command, Stdio};

/// The one JSON line `allgreen app` prints on stdout once it serves.
#[derive(Debug, PartialEq, serde::Deserialize)]
pub struct Ready {
    pub url: String,
    pub token: String,
}

const LOOPBACK: &str = "http://127.0.0.1:";

pub fn parse_ready(line: &str) -> Result<Ready, String> {
    let ready: Ready =
        serde_json::from_str(line.trim()).map_err(|e| format!("unreadable start line: {e}"))?;
    // the port must be followed by the path, so `http://127.0.0.1:1@evil.com/` is refused
    let rest = ready.url.strip_prefix(LOOPBACK).unwrap_or("");
    let port_len = rest.bytes().take_while(u8::is_ascii_digit).count();
    if port_len == 0 || !rest[port_len..].starts_with('/') {
        return Err(format!("the server must listen on {LOOPBACK}<port>/"));
    }
    Ok(ready)
}

/// `node <main> app --data-dir <data_dir>`, with its browsers in `<data_dir>/browsers`.
/// stdin stays piped: closing it is how the shell asks the server to stop.
pub fn node_command(node: &Path, main: &Path, data_dir: &Path) -> Command {
    let mut command = Command::new(node);
    command
        .arg(main)
        .args(["app", "--data-dir"])
        .arg(data_dir)
        .env("PLAYWRIGHT_BROWSERS_PATH", data_dir.join("browsers"))
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        command.creation_flags(CREATE_NO_WINDOW);
    }
    #[cfg(unix)]
    {
        use std::os::unix::process::CommandExt;
        // its own process group, so quitting can kill the whole tree
        command.process_group(0);
    }
    command
}

/// The last lines of the server's stderr, shown when it fails to start or dies.
#[derive(Debug, Default)]
pub struct Tail {
    lines: VecDeque<String>,
}

impl Tail {
    pub const MAX: usize = 50;

    pub fn push(&mut self, line: String) {
        if self.lines.len() == Self::MAX {
            self.lines.pop_front();
        }
        self.lines.push_back(line);
    }

    pub fn text(&self) -> String {
        Vec::from(self.lines.clone()).join("\n")
    }
}

/// True when `url` is on `origin` (`http://127.0.0.1:<port>`), the app's own pages.
pub fn is_app_origin(url: &str, origin: &str) -> bool {
    match url.strip_prefix(origin) {
        Some(rest) => rest.is_empty() || rest.starts_with(['/', '?', '#']),
        None => false,
    }
}

/// Percent-encodes every byte but ASCII letters and digits, for `decodeURIComponent` in a URL fragment.
pub fn hash_encode(text: &str) -> String {
    text.bytes()
        .map(|b| {
            if b.is_ascii_alphanumeric() {
                char::from(b).to_string()
            } else {
                format!("%{b:02X}")
            }
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_ready_reads_a_valid_line() {
        let line = r#"{"url":"http://127.0.0.1:5173/?token=abc","token":"abc"}"#;
        assert_eq!(
            parse_ready(line),
            Ok(Ready {
                url: "http://127.0.0.1:5173/?token=abc".into(),
                token: "abc".into()
            })
        );
    }

    #[test]
    fn parse_ready_refuses_broken_json() {
        assert!(parse_ready(r#"{"url":"http://127.0.0.1:5173/""#).is_err());
        assert!(parse_ready("Listening").is_err());
    }

    #[test]
    fn parse_ready_refuses_an_url_off_loopback() {
        for url in [
            "http://localhost:5173/",
            "https://127.0.0.1:5173/",
            "http://127.0.0.1.evil.com:5173/",
            "http://127.0.0.1:5173@evil.com/",
            "http://127.0.0.1:/",
        ] {
            let line = format!(r#"{{"url":"{url}","token":"t"}}"#);
            assert!(parse_ready(&line).is_err(), "{url}");
        }
    }

    #[test]
    fn is_app_origin_accepts_the_same_port_only() {
        let origin = "http://127.0.0.1:5173";
        assert!(is_app_origin("http://127.0.0.1:5173", origin));
        assert!(is_app_origin("http://127.0.0.1:5173/projects?x=1", origin));
        assert!(is_app_origin("http://127.0.0.1:5173#top", origin));
        assert!(!is_app_origin("http://127.0.0.1:5174/", origin));
        assert!(!is_app_origin("http://127.0.0.1:51730/", origin));
        assert!(!is_app_origin("https://127.0.0.1:5173/", origin));
        assert!(!is_app_origin("http://127.0.0.1.evil.com/", origin));
        assert!(!is_app_origin("http://127.0.0.1:5173.evil.com/", origin));
        assert!(!is_app_origin("http://127.0.0.1:5173@evil.com/", origin));
    }

    #[test]
    fn tail_keeps_the_last_50_lines() {
        let mut tail = Tail::default();
        for i in 0..120 {
            tail.push(format!("line {i}"));
        }
        let text = tail.text();
        assert_eq!(text.lines().count(), 50);
        assert!(text.starts_with("line 70\n"));
        assert!(text.ends_with("line 119"));
    }

    #[test]
    fn node_command_passes_the_data_dir_and_browsers_path() {
        let data_dir = Path::new("/data/Zoé Martin/Allgreen");
        let command = node_command(Path::new("node"), Path::new("/app/main.js"), data_dir);
        let args: Vec<_> = command.get_args().collect();
        assert_eq!(
            args,
            [
                "/app/main.js",
                "app",
                "--data-dir",
                "/data/Zoé Martin/Allgreen"
            ]
        );
        let browsers = command
            .get_envs()
            .find(|(key, _)| *key == "PLAYWRIGHT_BROWSERS_PATH")
            .and_then(|(_, value)| value);
        assert_eq!(browsers, Some(data_dir.join("browsers").as_os_str()));
    }

    #[test]
    fn hash_encode_escapes_all_but_letters_and_digits() {
        assert_eq!(hash_encode("a b%é#\n1"), "a%20b%25%C3%A9%23%0A1");
    }
}
