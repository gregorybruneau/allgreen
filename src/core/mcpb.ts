import { zip } from './zip.js'

/**
 * A Claude Desktop extension (`.mcpb`, a zip holding `manifest.json`) that starts `launch`: this machine's own
 * Allgreen relay (`allgreen mcp --app`), so it only works where it was made.
 */
export function mcpbBundle(
  launch: { command: string; args: string[] },
  opts: { version: string; platform: NodeJS.Platform },
): Buffer {
  const manifest = {
    manifest_version: '0.3',
    name: 'allgreen',
    display_name: 'Allgreen',
    version: opts.version,
    description:
      'Lets Claude use the Allgreen app open on this computer: projects, plans, runs and their reports.',
    author: { name: 'Allgreen' },
    // the app's own Node and script, outside the bundle: they follow the app's updates
    server: { type: 'binary', entry_point: launch.command, mcp_config: launch },
    compatibility: { platforms: [opts.platform] },
  }
  return zip([{ name: 'manifest.json', data: Buffer.from(JSON.stringify(manifest, null, 2)) }])
}
