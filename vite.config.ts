import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { defineConfig } from 'vite'

// `pnpm dev:ui`: run `allgreen ui --no-open` (port 4747) in a project folder, then open
// http://localhost:5173/?token=<its token>; API calls are proxied to that server.
const API = 'http://127.0.0.1:4747'

export default defineConfig({
  root: 'src/ui',
  plugins: [
    vue(),
    ui({
      ui: {
        colors: { primary: 'emerald', neutral: 'stone' },
        // AA on hover too: the default lightens solid buttons (/75), below 4.5:1 under white text.
        button: {
          compoundVariants: [
            {
              color: 'primary',
              variant: 'solid',
              class:
                'hover:bg-primary-900 active:bg-primary-900 dark:hover:bg-primary-300 dark:active:bg-primary-300',
            },
            {
              color: 'warning',
              variant: 'solid',
              class:
                'hover:bg-warning-900 active:bg-warning-900 dark:hover:bg-warning-300 dark:active:bg-warning-300',
            },
          ],
        },
      },
      // Bundle every `i-lucide-*` the sources name: nothing is fetched from the icon API at run time.
      icon: { clientBundle: { scan: true } },
    }),
  ],
  // one local bundle served from this machine: its size does not cross a network
  build: { outDir: '../../dist/ui', emptyOutDir: true, chunkSizeWarningLimit: 1024 },
  server: {
    proxy: { '/api': { target: API, changeOrigin: true, headers: { origin: API } } },
  },
})
