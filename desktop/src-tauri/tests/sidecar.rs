// Runs sidecar.rs's unit tests in a binary that does not link Tauri (a Tauri test exe on Windows
// lacks the common-controls manifest and dies before any test runs).
#[path = "../src/sidecar.rs"]
#[allow(dead_code)]
mod sidecar;
