import { expect, it } from 'vitest'
import { revealCommand } from './reveal.js'

it('selects the file in Explorer, or opens its folder when the path is too long to select', () => {
  const short = 'C:\\data\\runs\\r1\\shot.png'
  expect(revealCommand(short, 'win32')).toEqual(['explorer.exe', [`/select,"${short}"`]])
  const dir = `C:\\data\\${'x'.repeat(220)}`
  const long = `${dir}\\allgreen-capture-3-${'a'.repeat(40)}.png`
  expect(long.length).toBeGreaterThanOrEqual(260)
  expect(revealCommand(long, 'win32')).toEqual(['explorer.exe', [`"${dir}"`]])
  expect(revealCommand('/r/shot.png', 'darwin')).toEqual(['open', ['-R', '/r/shot.png']])
  expect(revealCommand('/r/shot.png', 'linux')).toEqual(['xdg-open', ['/r']])
})

it('opens a folder itself, inside it, on every system', () => {
  expect(revealCommand('C:\\data\\runs', 'win32', true)).toEqual([
    'explorer.exe',
    ['"C:\\data\\runs"'],
  ])
  expect(revealCommand('/data/runs', 'darwin', true)).toEqual(['open', ['/data/runs']])
  expect(revealCommand('/data/runs', 'linux', true)).toEqual(['xdg-open', ['/data/runs']])
})
