// Every phase 1 gesture and check, run for real on the demo site's playground (Chromium, Desktop).
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { failureText } from '../src/core/failures.js'
import { runProject } from '../src/core/run.js'
import type { Step } from '../src/core/schema.js'
import { fileStore } from '../src/core/store.js'
import { serveDemo } from './helpers/serve-demo.js'

const DEMO = fileURLToPath(new URL('../demo/allgreen/', import.meta.url))
let server: Awaited<ReturnType<typeof serveDemo>>
const dirs: string[] = []
beforeAll(async () => {
  server = await serveDemo()
})
afterAll(async () => {
  await server.close()
  await Promise.all(dirs.map((d) => rm(d, { recursive: true, force: true })))
})

const role = (r: string, name?: string) =>
  ({ by: 'role', role: r, ...(name && { name }) }) as Extract<Step, { target: unknown }>['target']
const text = (t: string) => ({ by: 'text', text: t }) as const
const label = (t: string) => ({ by: 'label', text: t }) as const

/** A copy of the demo project on the demo site, Chromium Desktop only, with no sign-in plan, and these plans. */
async function project(plans: Record<string, Step[]>) {
  const dir = await mkdtemp(join(tmpdir(), 'allgreen-phase1-'))
  dirs.push(dir)
  await cp(DEMO, join(dir, 'allgreen'), {
    recursive: true,
    filter: (src) => !src.endsWith('secrets.local.json'),
  })
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  delete p.loginPlan // nothing here needs to sign in
  await writeFile(
    file,
    JSON.stringify({ ...p, baseUrl: server.url, browsers: ['chromium'], devices: ['Desktop'] }),
  )
  await writeFile(join(dir, 'allgreen', 'secrets.local.json'), '{"CODE":"pending"}')
  await mkdir(join(dir, 'allgreen', 'files'))
  await writeFile(join(dir, 'allgreen', 'files', 'cv.txt'), 'me')
  for (const [slug, steps] of Object.entries(plans))
    await writeFile(
      join(dir, 'allgreen', 'plans', `${slug}.json`),
      JSON.stringify({ version: 1, name: slug, steps }),
    )
  return dir
}

const ALL: Step[] = [
  { action: 'goto', path: '/playground.html' },
  { action: 'expectUrl', path: '/playground.html', exact: true },
  { action: 'expectTitle', text: 'Playground', exact: true },
  { action: 'hover', target: text('Account') },
  { action: 'expectVisible', target: role('link', 'Orders') },
  { action: 'click', target: role('button', 'Twice'), double: true },
  { action: 'expectText', target: text('Double-clicked'), text: 'Double-clicked', exact: true },
  { action: 'click', target: role('region', 'Board'), button: 'right' },
  { action: 'expectText', target: { by: 'text', text: 'Context menu' }, text: 'opened' },
  { action: 'drag', target: text('Card'), to: { by: 'text', text: 'Done', exact: true } },
  { action: 'expectVisible', target: text('Card dropped') },
  { action: 'upload', target: label('CV'), files: ['cv.txt'] },
  { action: 'expectVisible', target: text('Received cv.txt') },
  { action: 'select', target: label('Sizes'), options: ['S', 'L'] },
  { action: 'expectValue', target: label('Sizes'), values: ['S', 'L'] },
  { action: 'fill', target: label('Search'), value: 'abc', sequentially: true },
  { action: 'expectVisible', target: text('Typed abc') },
  { action: 'fill', target: label('Search'), value: '' },
  { action: 'expectEmpty', target: label('Search') },
  { action: 'expectDisabled', target: role('button', 'Locked') },
  { action: 'expectEnabled', target: role('button', 'Locked'), not: true },
  { action: 'expectChecked', target: label('Newsletter') },
  { action: 'expectEditable', target: label('Notes') },
  { action: 'expectEmpty', target: label('Notes') },
  { action: 'expectAttribute', target: role('link', 'Help'), name: 'href', value: '/help.html' },
  { action: 'expectAttribute', target: role('link', 'Help'), name: 'href', value: '/x', not: true },
  { action: 'expectCount', target: role('button', 'Open'), count: 3 },
  { action: 'expectCount', target: role('button', 'Open'), count: 2, not: true },
  {
    action: 'expectText',
    target: { ...role('listitem'), hasText: 'Order 42' },
    text: '{{CODE}}',
  },
  { action: 'expectAttached', target: role('button', 'Back to top') },
  { action: 'expectInViewport', target: role('button', 'Back to top'), not: true },
  { action: 'scrollTo', target: role('button', 'Back to top') },
  { action: 'expectInViewport', target: role('button', 'Back to top') },
  { action: 'click', target: { ...role('button', 'Open'), last: true } },
  { action: 'expectFocused', target: { ...role('button', 'Open'), last: true } },
]

test('every gesture and check passes on the playground', async () => {
  const dir = await project({ all: ALL })
  const r = await runProject(fileStore(dir), { plans: ['all'] })
  const c = r.cells.find((x) => x.plan === 'all')
  expect(c?.status, JSON.stringify(c?.failure)).toBe('passed')
}, 180_000)

test('a wrong check of each kind fails with what was expected and what was there, secrets hidden', async () => {
  const wrong: Record<string, Step[]> = {
    text: [{ action: 'expectText', target: text('Playground'), text: 'Shop', exact: true }],
    count: [{ action: 'expectCount', target: role('button', 'Open'), count: 2 }],
    state: [{ action: 'expectEnabled', target: role('button', 'Locked') }],
    opposite: [{ action: 'expectChecked', target: label('Newsletter'), not: true }],
    attribute: [
      { action: 'expectAttribute', target: role('link', 'Help'), name: 'href', value: '/x' },
    ],
    secret: [{ action: 'expectText', target: role('heading'), text: '{{CODE}}' }],
  }
  const plans = Object.fromEntries(
    Object.entries(wrong).map(([k, steps]) => [
      k,
      [{ action: 'goto', path: '/playground.html' }, ...steps],
    ]),
  ) as Record<string, Step[]>
  const dir = await project(plans)
  const r = await runProject(fileStore(dir), { plans: Object.keys(plans), locale: 'fr' })
  const said = (plan: string) => {
    const f = r.cells.find((x) => x.plan === plan)?.failure
    expect(f, plan).toBeDefined()
    return failureText(f!, 'fr')
  }
  expect(said('text')).toBe('« Playground » affiche « Playground » au lieu de « Shop ».')
  expect(said('count')).toBe('3 éléments correspondent à « Open » au lieu de 2.')
  expect(said('state')).toBe('« Locked » n’est pas activé.')
  expect(said('opposite')).toBe('« Newsletter » est toujours coché.')
  expect(said('attribute')).toBe(
    '« Help » a l’attribut « href » à « /help.html » au lieu de « /x ».',
  )
  expect(JSON.stringify(r)).not.toContain('pending')
}, 180_000)

test('phase 2a: back, forward, reload, focus, tap, scroll, wait until, and the new ways to name', async () => {
  const steps: Step[] = [
    { action: 'goto', path: '/playground.html' },
    { action: 'expectVisible', target: { by: 'alt', text: 'Allgreen logo' } },
    { action: 'expectVisible', target: { by: 'title', text: 'Opens the help', exact: true } },
    { action: 'expectText', target: { by: 'testId', text: 'cart-total' }, text: '12 €' },
    { action: 'expectEmpty', target: { by: 'css', text: '#focus-out' } },
    { action: 'click', target: role('button', 'Load later') },
    { action: 'waitFor', target: text('Loaded'), state: 'visible', seconds: 5 },
    { action: 'waitFor', target: text('Loading…'), state: 'hidden', seconds: 5 },
    { action: 'focus', target: label('Focus me') },
    { action: 'expectText', target: { by: 'css', text: '#focus-out' }, text: 'Focused' },
    { action: 'tap', target: role('button', 'Touch me') },
    { action: 'expectText', target: { by: 'css', text: '#touch-out' }, text: 'Clicked' },
    { action: 'expectInViewport', target: role('button', 'Back to top'), not: true },
    { action: 'scroll', direction: 'down', screens: 20 },
    { action: 'expectInViewport', target: role('button', 'Back to top') },
    { action: 'scroll', direction: 'up', screens: 20 },
    { action: 'expectInViewport', target: role('button', 'Back to top'), not: true },
    { action: 'goto', path: '/thanks.html' },
    { action: 'goBack' },
    { action: 'expectUrl', path: '/playground.html' },
    { action: 'goForward' },
    { action: 'expectUrl', path: '/thanks.html' },
    { action: 'reload' },
    { action: 'expectUrl', path: '/thanks.html' },
  ]
  const late: Step[] = [
    { action: 'goto', path: '/playground.html' },
    { action: 'waitFor', target: text('Never there'), state: 'visible', seconds: 1 },
  ]
  const stays: Step[] = [
    { action: 'goto', path: '/playground.html' },
    { action: 'waitFor', target: text('Loading…'), state: 'hidden', seconds: 1 },
  ]
  const code: Step[] = [
    { action: 'goto', path: '/playground.html' },
    { action: 'click', target: { by: 'css', text: 'a[' } },
  ]
  const dir = await project({ all: steps, late, stays, code })
  const r = await runProject(fileStore(dir), {
    plans: ['all', 'late', 'stays', 'code'],
    locale: 'fr',
  })
  const c = r.cells.find((x) => x.plan === 'all')
  expect(c?.status, JSON.stringify(c?.failure)).toBe('passed')
  const said = (plan: string) => {
    const f = r.cells.find((x) => x.plan === plan)?.failure
    return f && failureText(f, 'fr')
  }
  expect([said('late'), said('stays'), said('code')]).toEqual([
    'Aucun élément ne correspond\u00a0: vérifiez son texte ou son type d’élément sur la page.',
    'L’élément était toujours affiché à la fin du délai.',
    'Le code de l’élément dans la page n’est pas valide\u00a0: vérifiez-le, ou reconnaissez l’élément autrement.',
  ])
}, 180_000)

test('phase 2a: a tap on a touch screen is a touch', async () => {
  const dir = await project({
    tap: [
      { action: 'goto', path: '/playground.html' },
      { action: 'tap', target: role('button', 'Touch me') },
      { action: 'expectText', target: { by: 'css', text: '#touch-out' }, text: 'Touched' },
    ],
  })
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  await writeFile(file, JSON.stringify({ ...p, devices: ['Pixel 7'] }))
  const r = await runProject(fileStore(dir), { plans: ['tap'] })
  const c = r.cells.find((x) => x.plan === 'tap')
  expect(c?.status, JSON.stringify(c?.failure)).toBe('passed')
}, 180_000)

test('phase 2b: dialogs, a download, a new tab, an embedded frame', async () => {
  const steps: Step[] = [
    { action: 'goto', path: '/playground.html' },
    { action: 'click', target: role('button', 'Delete the list') }, // unanswered: dismissed
    { action: 'expectText', target: { by: 'css', text: '#ask-out' }, text: 'Kept' },
    { action: 'dialog', accept: true },
    { action: 'click', target: role('button', 'Delete the list') },
    { action: 'expectDialog', text: 'whole list' },
    { action: 'expectText', target: { by: 'css', text: '#ask-out' }, text: 'Deleted' },
    { action: 'dialog', accept: true, answer: 'Ada' },
    { action: 'click', target: role('button', 'Say your name') },
    { action: 'expectText', target: { by: 'css', text: '#name-out' }, text: 'Hello Ada' },
    { action: 'click', target: role('link', 'Download the order'), download: { name: 'order' } },
    { action: 'fill', target: { ...label('Card'), frame: { title: 'Payment' } }, value: '4242' },
    { action: 'click', target: { ...role('button', 'Pay'), frame: { nth: 1 } } },
    { action: 'expectVisible', target: { ...role('button', 'Paid'), frame: { title: 'Payment' } } },
    { action: 'click', target: role('link', 'Open the thanks page'), opensTab: true },
    { action: 'expectUrl', path: '/thanks.html' },
    { action: 'firstTab' },
    { action: 'expectUrl', path: '/playground.html' },
  ]
  const wrong: Record<string, Step[]> = {
    'no-tab': [{ action: 'click', target: role('button', 'Load later'), opensTab: true }],
    'no-download': [{ action: 'click', target: role('button', 'Load later'), download: {} }],
    'file-name': [
      { action: 'click', target: role('link', 'Download the order'), download: { name: 'pdf' } },
    ],
    'no-dialog': [{ action: 'expectDialog', text: 'Sure?' }],
    'other-dialog': [
      { action: 'click', target: role('button', 'Delete the list') },
      { action: 'expectDialog', text: 'Sure?' },
    ],
  }
  const plans = Object.fromEntries(
    Object.entries(wrong).map(([k, s]) => [
      k,
      [{ action: 'goto', path: '/playground.html' }, ...s],
    ]),
  ) as Record<string, Step[]>
  const dir = await project({ all: steps, ...plans })
  // the good plan on every browser
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  await writeFile(file, JSON.stringify({ ...p, browsers: ['chromium', 'firefox', 'webkit'] }))
  const every = await runProject(fileStore(dir), { plans: ['all'] })
  for (const cell of every.cells)
    expect(cell.status, `${cell.browser} ${JSON.stringify(cell.failure)}`).toBe('passed')
  await writeFile(file, JSON.stringify(p))
  const r = await runProject(fileStore(dir), {
    plans: ['all', ...Object.keys(plans)],
    locale: 'fr',
  })
  const c = r.cells.find((x) => x.plan === 'all')
  expect(c?.status, JSON.stringify(c?.failure)).toBe('passed')
  const said = (plan: string) => {
    const f = r.cells.find((x) => x.plan === plan)?.failure
    return f && failureText(f, 'fr')
  }
  expect(Object.keys(wrong).map(said)).toEqual([
    'Le clic n’a pas ouvert de nouvel onglet.',
    'Le clic n’a pas téléchargé de fichier.',
    'Le fichier téléchargé s’appelle «\u00a0order-42.txt\u00a0», sans «\u00a0pdf\u00a0» dans son nom.',
    'Aucune boîte de dialogue ne s’est affichée, donc aucune ne disait «\u00a0Sure?\u00a0».',
    'La dernière boîte de dialogue disait «\u00a0Delete the whole list?\u00a0»\u00a0: cela ne contient pas «\u00a0Sure?\u00a0».',
  ])
  // the file downloaded is kept with the captures
  expect(c?.captures).toEqual([
    {
      stepIndex: 10,
      name: 'order-42.txt',
      path: expect.stringMatching(/^artifacts\//),
      file: true,
    },
  ])
}, 240_000)

test('phase 2c: a banner is closed whenever it shows, an error in the page fails its step', async () => {
  const dir = await project({
    banner: [
      { action: 'goto', path: '/playground.html?banner=1' },
      { action: 'wait', ms: 800 }, // the banner is up, over the page
      { action: 'click', target: role('button', 'Load later') },
      { action: 'expectVisible', target: text('Loaded') },
      { action: 'expectHidden', target: text('We use cookies') },
    ],
    broken: [
      { action: 'goto', path: '/playground.html' },
      // the last step: its error must not be lost
      { action: 'click', target: role('button', 'Break the page') },
    ],
  })
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  // without the setting, the banner is in the way: the test proves the setting
  const without = await runProject(fileStore(dir), { plans: ['banner'] })
  expect(without.cells[0]?.status).toBe('failed')
  await writeFile(
    file,
    JSON.stringify({
      ...p,
      banners: [{ shows: text('We use cookies'), close: role('button', 'Accept') }],
      pageErrors: true,
    }),
  )
  const r = await runProject(fileStore(dir), { plans: ['banner', 'broken'], locale: 'fr' })
  const banner = r.cells.find((x) => x.plan === 'banner')
  expect(banner?.status, JSON.stringify(banner?.failure)).toBe('passed')
  const f = r.cells.find((x) => x.plan === 'broken')?.failure
  expect(f?.stepIndex).toBe(1)
  expect(f && failureText(f, 'fr')).toBe(
    'La page a eu une erreur\u00a0: «\u00a0The cart is broken\u00a0».',
  )
}, 180_000)

test('a run in German says its steps and failures in German', async () => {
  const dir = await project({
    de: [
      { action: 'goto', path: '/playground.html' },
      { action: 'expectText', target: text('Playground'), text: 'Shop', exact: true },
    ],
  })
  const r = await runProject(fileStore(dir), { plans: ['de'], locale: 'de' })
  const f = r.cells[0]?.failure
  expect(f?.stepPhrase).toBe('Prüfen, dass „Playground“ genau den Text „Shop“ hat')
  expect(f && failureText(f, 'de')).toMatch(/„Playground“.*„Shop“/)
}, 120_000)

test('the simulated conditions of a project: language, time zone, look, motion, screen, real Chrome', async () => {
  const dir = await project({
    env: [
      { action: 'goto', path: '/playground.html' },
      {
        action: 'expectText',
        target: { by: 'css', text: '#env' },
        text: 'de-DE America/New_York dark still 1600x900 Google Chrome',
        exact: true,
      },
    ],
  })
  const file = join(dir, 'allgreen', 'project.json')
  const p = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>
  await writeFile(
    file,
    JSON.stringify({
      ...p,
      conditions: {
        locale: 'de-DE',
        timezone: 'America/New_York',
        colorScheme: 'dark',
        reducedMotion: true,
        desktopSize: { width: 1600, height: 900 },
        chromium: 'chrome',
      },
    }),
  )
  const r = await runProject(fileStore(dir), { plans: ['env'] })
  const c = r.cells[0]
  expect(c?.status, JSON.stringify(c?.failure)).toBe('passed')
  // Edge: it runs there when installed (as on CI); otherwise that is said in plain words
  await writeFile(file, JSON.stringify({ ...p, conditions: { chromium: 'msedge' } }))
  const edge = await runProject(fileStore(dir), { plans: ['env'], locale: 'fr' })
  const f = edge.cells[0]?.failure
  if (f?.code === 'browserNotInstalled')
    expect(failureText(f, 'fr')).toBe(
      'Microsoft Edge n’est pas installé sur cet ordinateur\u00a0: installez-le, ou choisissez Chromium dans les réglages du projet.',
    )
  else expect(JSON.stringify(f)).toContain('Microsoft Edge')
}, 180_000)
