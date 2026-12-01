// What the desktop app's window gives the interface; absent in a browser.
export {}

declare global {
  interface Window {
    allgreenShell?: {
      /** The system's folder dialog: the chosen folder's absolute path, or undefined if cancelled. */
      pickFolder(): Promise<string | undefined>
      /** Brings the app window to the front (restored if minimized); absent in older shells. */
      bringToFront?(): Promise<void>
    }
  }
}
