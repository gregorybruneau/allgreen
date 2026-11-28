import { describe, expect, it } from 'vitest'
import { syncedFolder, type SyncEnv } from './synced.js'

const mac: SyncEnv = { home: '/Users/greg', platform: 'darwin', vars: {} }
const win: SyncEnv = {
  home: 'C:\\Users\\Greg',
  platform: 'win32',
  vars: {
    OneDrive: 'C:\\Users\\Greg\\OneDrive',
    OneDriveCommercial: 'D:\\Work\\OneDrive - Acme',
  },
}

describe('syncedFolder', () => {
  it('synced folders are recognised', () => {
    const cases: [string, SyncEnv, ReturnType<typeof syncedFolder>][] = [
      ['/Users/greg/Library/Mobile Documents/com~apple~CloudDocs/shop', mac, 'iCloud'],
      ['/Users/greg/Library/CloudStorage/iCloud Drive/shop', mac, 'iCloud'],
      ['/Users/greg/Library/CloudStorage/OneDrive-Personal/shop', mac, 'OneDrive'],
      ['/Users/greg/Library/CloudStorage/Dropbox/shop', mac, 'Dropbox'],
      ['/Users/greg/Library/CloudStorage/GoogleDrive-me@x.com/My Drive/shop', mac, 'Google Drive'],
      ['/Users/greg/Library/CloudStorage/Box-Box/shop', mac, undefined],
      ['/Users/greg/Dropbox/shop', mac, 'Dropbox'],
      ['/Users/greg/Documents/shop', mac, 'maybe iCloud'],
      ['/Users/greg/Desktop', mac, 'maybe iCloud'],
      ['/Users/greg/Documents-old/shop', mac, undefined],
      ['/Users/greg/Projects/shop', mac, undefined],
      ['/home/greg/Documents/shop', { ...mac, platform: 'linux' }, undefined],
      ['C:\\Users\\Greg\\OneDrive\\shop', win, 'OneDrive'],
      ['c:\\users\\greg\\onedrive\\Shop', win, 'OneDrive'],
      ['D:\\Work\\OneDrive - Acme\\shop', win, 'OneDrive'],
      ['C:\\Users\\Greg\\OneDrive-old\\shop', win, undefined],
      ['C:\\Users\\Greg\\Dropbox\\shop', win, 'Dropbox'],
      ['C:\\Users\\Greg\\Dropbox2\\shop', win, undefined],
      ['G:\\My Drive\\shop', win, 'Google Drive'],
      ['G:\\Mon Drive\\clients\\shop', win, 'Google Drive'],
      ['C:\\Users\\Greg\\Documents\\shop', win, undefined],
    ]
    for (const [path, env, expected] of cases) expect(syncedFolder(path, env), path).toBe(expected)
  })
})
