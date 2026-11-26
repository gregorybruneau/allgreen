// `pnpm demo:site [port]`: serve the demo site for manual runs (needs `pnpm build`).
import { serveDemoSite } from '../dist/server/demo-site.js'

const { url } = await serveDemoSite({ port: Number(process.argv[2]) || 0 })
console.log(`Demo site on ${url}`)
