fn main() {
    // filled by the packaging step; empty in development, but the resource paths must exist
    for dir in ["resources/node", "resources/app"] {
        std::fs::create_dir_all(dir).expect("cannot create the resources folder");
    }
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&["pick_folder", "open_external", "bring_to_front"]),
    ))
    .expect("failed to run tauri-build");
}
