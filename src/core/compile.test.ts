import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { compilePlan, compileTarget } from './compile.js'
import type { Plan } from './schema.js'

const FROM = '@playwright/test'
const plan = (steps: Plan['steps'], name = 'P'): Plan => ({ version: 1, name, steps })
const compile = (p: Plan): string =>
  compilePlan({ isLoginPlan: false, plan: p, locale: 'en', importFrom: FROM })

function callNames(source: string): string[] {
  const names: string[] = []
  const sf = ts.createSourceFile('a.spec.ts', source, ts.ScriptTarget.Latest, true)
  const visit = (n: ts.Node): void => {
    if (ts.isCallExpression(n)) names.push(n.expression.getText(sf))
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return names
}

describe('compileTarget', () => {
  it('chains within first, then the target, then nth', () => {
    expect(
      compileTarget({
        by: 'role',
        role: 'button',
        name: 'Add to cart',
        nth: 2,
        within: { by: 'role', role: 'region', name: 'Product B' },
      }),
    ).toBe(
      'page.getByRole("region", { name: "Product B" }).getByRole("button", { name: "Add to cart" }).nth(1)',
    )
  })
  it('emits nth and exact as a number and a boolean even if a plan bypassed the schema', () => {
    const evil = 'true }); process.exit(1); ({ a: 1'
    const src = compileTarget({
      by: 'text',
      text: 'Hi',
      exact: evil as unknown as boolean,
      nth: evil as unknown as number,
    })
    expect(src).toBe('page.getByText("Hi", { exact: true }).nth(NaN)')
  })
  it('handles label, text, placeholder and exact', () => {
    expect(compileTarget({ by: 'label', text: 'Email' })).toBe('page.getByLabel("Email")')
    expect(compileTarget({ by: 'text', text: 'Hi', exact: true })).toBe(
      'page.getByText("Hi", { exact: true })',
    )
    expect(compileTarget({ by: 'placeholder', text: 'Search' })).toBe(
      'page.getByPlaceholder("Search")',
    )
  })
})

describe('compilePlan', () => {
  it.each(['"); process.exit(1); ("', '`${process.exit(1)}`"); process.exit(1); ("'])(
    'never turns plan text into code: %s',
    (evil) => {
      const source = compile(
        plan(
          [
            { action: 'goto', path: `/${evil}` },
            { action: 'click', target: { by: 'text', text: evil } },
            { action: 'fill', target: { by: 'label', text: evil }, value: evil },
            { action: 'expectTitle', text: evil },
            { action: 'expectUrl', path: `/${evil}` },
          ],
          evil,
        ),
      )
      expect(source).toContain(JSON.stringify(evil))
      expect(callNames(source)).not.toContain('process.exit')
    },
  )

  it('turns a whole {{NAME}} value into an env read and never prints the name value', () => {
    const source = compile(
      plan([{ action: 'fill', target: { by: 'label', text: 'Password' }, value: '{{PASSWORD}}' }]),
    )
    expect(source).toContain('process.env.ALLGREEN_PASSWORD ?? ""')
    expect(source).toContain('••••')
    const lit = compile(
      plan([{ action: 'fill', target: { by: 'label', text: 'x' }, value: 'a {{PASSWORD}}' }]),
    )
    expect(lit).not.toContain('process.env')
  })

  it('never prints a secret in a failed value check', () => {
    const source = compile(
      plan([
        { action: 'expectValue', target: { by: 'label', text: 'Password' }, value: '{{PASSWORD}}' },
      ]),
    )
    expect(source).not.toContain('toHaveValue')
    expect(source).toContain('expect.poll(')
    expect(source).toContain('inputValue()')
    expect(source).toContain('process.env.ALLGREEN_PASSWORD ?? ""')
    expect(source).toContain('value matches secret PASSWORD')
    expect(ts.transpileModule(source, { reportDiagnostics: true }).diagnostics).toEqual([])
  })

  it('everyStep attaches a screenshot after each step but screenshot steps', () => {
    const p = plan([
      { action: 'goto', path: '/' },
      { action: 'click', target: { by: 'text', text: 'Go' } },
      { action: 'screenshot', name: 'S' },
    ])
    const source = compilePlan({
      isLoginPlan: false,
      plan: p,
      locale: 'en',
      importFrom: '@playwright/test',
      everyStep: true,
    })
    expect(source).toContain('allgreen-step:0')
    expect(source).toContain('allgreen-step:1')
    expect(source).not.toContain('allgreen-step:2')
    expect(source).toMatch(/try \{\n\s+const stepShot[^]*?\} catch \{\}/) // best effort: never fails a step
    expect(ts.transpileModule(source, { reportDiagnostics: true }).diagnostics).toEqual([])
    expect(compile(p)).not.toContain('allgreen-step:')
  })

  const filmed = (p: Plan, pointer: boolean): string =>
    compilePlan({ isLoginPlan: false, plan: p, locale: 'en', importFrom: FROM, film: { pointer } })
  const human = plan([
    { action: 'goto', path: '/' },
    { action: 'click', target: { by: 'text', text: 'Go' } },
    { action: 'fill', target: { by: 'label', text: 'Name' }, value: 'hello' },
    { action: 'expectPageLook', name: 'home' },
    { action: 'screenshot', name: 'S' },
  ])

  it('plays a filmed plan like a person', () => {
    const source = filmed(human, false)
    // the element reached before the click and the fill: smooth scroll, then the mouse travels
    // where Playwright leaves the page: a pointer action centres an element out of view, typing scrolls the least
    expect(source).toContain('block: pointer ? "center" : "nearest"')
    expect(source).toContain('steps: 15')
    // the pointer rests on the element before the click, so the video shows it there
    expect(source).toMatch(
      /steps: 15 \}\)\n\s+\/\/[^\n]*\n\s+await new Promise\(\(r\) => setTimeout\(r, 350\)\)/,
    )
    expect(source).toMatch(
      /await reach\(page\.getByText\("Go"\), true\)\n\s+await page\.getByText\("Go"\)\.click\(\)/,
    )
    expect(source).not.toMatch(/reach\(page\)/) // a page step has no element to reach
    // typed only where letters make sense (a date field would read another date), with no action limit
    expect(source).toContain('.pressSequentially("hello", { delay: 80, timeout: 0 })')
    expect(source).toMatch(/if \(await typeable\(page\.getByLabel\("Name"\)\)\) \{/)
    expect(source).toContain('else await page.getByLabel("Name").fill("hello")')
    // the mouse goes only where a normal run's pointer action would take it
    expect(source).toMatch(/await reach\(page\.getByText\("Go"\), true\)/)
    expect(source).toMatch(/await reach\(page\.getByLabel\("Name"\), false\)/)
    // each step ends with time for animations, and grows the time limit by what it adds
    expect(source.match(/await new Promise\(\(r\) => setTimeout\(r, 1000\)\)/g)).toHaveLength(5)
    expect(
      source.match(
        /if \(test\.info\(\)\.timeout\) test\.setTimeout\(test\.info\(\)\.timeout \+ 8000\)/g,
      ),
    ).toHaveLength(5)
    expect(source).toContain('("hello").length * 80')
    expect(ts.transpileModule(source, { reportDiagnostics: true }).diagnostics).toEqual([])
  })

  it('draws the pointer only when asked', () => {
    expect(filmed(human, true)).toContain('await page.context().addInitScript(')
    expect(filmed(human, true)).toContain('allgreen-pointer')
    // a finger on a touch screen
    expect(filmed(human, true)).toContain('navigator.maxTouchPoints > 0')
    expect(filmed(human, true)).toContain('<svg')
    expect(filmed(human, false)).not.toContain('allgreen-pointer')
    expect(compile(human)).not.toContain('allgreen-pointer')
    expect(
      ts.transpileModule(filmed(human, true), { reportDiagnostics: true }).diagnostics,
    ).toEqual([])
  })

  it('hides the pointer from screenshot steps (look checks: by the config)', () => {
    const source = filmed(human, true)
    const hide = 'style: "#allgreen-pointer { display: none !important }"'
    expect(source).toMatch(
      new RegExp(`page\\.screenshot\\(\\{[^\\n]*${hide.replace(/[{}()!]/g, '\\$&')}`),
    )
  })

  it('compiles plans as before when not filmed', () => {
    const source = compile(human)
    expect(source).not.toContain('pressSequentially')
    expect(source).not.toContain('setTimeout(r, 1000)')
    expect(source).not.toContain('mouse.move')
    expect(source).not.toContain('reach')
  })

  it('names capture files and attachments by step index only', () => {
    const name = 'He said "hi" / à l\'œil'
    const source = compile(
      plan([
        { action: 'goto', path: '/' },
        { action: 'screenshot', name },
        { action: 'screenshot', name },
      ]),
    )
    // named by index: the file is capture-1.webp, or capture-1.png when too tall for WebP
    expect(source).toContain('"capture-1")')
    expect(source).toContain('"capture-2")')
    expect(source).toContain('attach("allgreen-capture:1", { path, contentType })')
    expect(source).toContain('attach("allgreen-capture:2", { path, contentType })')
    expect(source).toContain('import { rm } from "node:fs/promises"')
    expect(source.split(name)).toHaveLength(1) // never raw: only the step title carries it, escaped
    expect(compile(plan([{ action: 'goto', path: '/' }]))).not.toContain('node:fs')
    expect(callNames(source)).toContain('page.screenshot')
    const out = ts.transpileModule(source, {
      reportDiagnostics: true,
      compilerOptions: { module: ts.ModuleKind.ESNext },
    })
    expect(out.diagnostics).toEqual([])
  })

  it('saves the session only in the login plan spec', () => {
    const p = plan([{ action: 'goto', path: '/' }])
    const plain = compile(p)
    expect(plain).not.toContain('storageState')
    expect(plain).not.toContain('testInfo')
    const login = compilePlan({ isLoginPlan: true, plan: p, locale: 'en', importFrom: FROM })
    expect(login).toContain('testInfo.project.metadata.storageStatePath')
    expect(ts.transpileModule(login, { reportDiagnostics: true }).diagnostics).toEqual([])
  })

  it('emits every step kind as valid TypeScript with numbered steps', () => {
    const t = { by: 'role', role: 'button', name: 'Go' } as const
    const source = compile(
      plan([
        { action: 'goto', path: '/a' },
        { action: 'click', target: t },
        { action: 'select', target: t, option: 'o' },
        { action: 'check', target: t, checked: false },
        { action: 'press', key: 'Enter' },
        { action: 'press', key: 'Tab', target: t },
        { action: 'wait', ms: 500 },
        { action: 'expectVisible', target: t },
        { action: 'expectHidden', target: t },
        { action: 'expectUrl', path: '/a.b' },
        { action: 'expectTitle', text: 'T (1)' },
        { action: 'expectValue', target: t, value: 'v' },
      ]),
    )
    const out = ts.transpileModule(source, {
      reportDiagnostics: true,
      compilerOptions: { module: ts.ModuleKind.ESNext },
    })
    expect(out.diagnostics).toEqual([])
    expect(source).toContain('import { test, expect } from "@playwright/test"')
    expect(source).toContain('test.step("[0] ')
    expect(source).toContain('test.step("[11] ')
    expect(source).toContain('{ box: true }')
    expect(source).toContain('page.keyboard.press("Enter")')
    expect(source).toContain('.setChecked(false)')
    expect(source).toContain('.selectOption("o")')
    expect(source).toContain('page.waitForTimeout(500)')
    expect(source).toContain('new RegExp("\\\\/a\\\\.b")')
    expect(source).toContain('new RegExp("T \\\\(1\\\\)")')
  })
})

describe('existing plans', () => {
  it('compile the same as before (the demo plans, every step kind)', async () => {
    const { readdir, readFile } = await import('node:fs/promises')
    const dir = new URL('../../demo/allgreen/plans/', import.meta.url)
    const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort()
    const all: Plan['steps'] = [
      { action: 'goto', path: '/a?b#c' },
      { action: 'click', target: { by: 'role', role: 'button', name: 'Go', nth: 2, exact: true } },
      { action: 'fill', target: { by: 'label', text: 'Email' }, value: '{{EMAIL}}' },
      { action: 'select', target: { by: 'label', text: 'Size' }, option: 'M' },
      { action: 'check', target: { by: 'label', text: 'Terms' }, checked: false },
      { action: 'press', key: 'Enter' },
      { action: 'press', key: 'Tab', target: { by: 'placeholder', text: 'Search' } },
      { action: 'wait', ms: 500 },
      {
        action: 'expectVisible',
        target: { by: 'text', text: 'Hi', within: { by: 'role', role: 'dialog' } },
      },
      { action: 'expectHidden', target: { by: 'text', text: 'Bye' } },
      { action: 'expectUrl', path: '/thanks' },
      { action: 'expectTitle', text: 'Shop' },
      { action: 'expectValue', target: { by: 'label', text: 'Zip' }, value: '75001' },
      { action: 'expectValue', target: { by: 'label', text: 'Pwd' }, value: '{{PASSWORD}}' },
      { action: 'screenshot', name: 'End' },
    ]
    const compiled = [
      ...(await Promise.all(
        files.map(async (f) =>
          compile(JSON.parse(await readFile(new URL(f, dir), 'utf8')) as Plan),
        ),
      )),
      compile(plan(all)),
    ].join('\n// ----\n')
    await expect(compiled).toMatchFileSnapshot('./__snapshots__/existing-plans.spec.txt')
  })
})

describe('phase 1 gestures', () => {
  const t = { by: 'text', text: 'X' } as const
  const body = (step: Plan['steps'][number]) =>
    compile(plan([step]))
      .split('\n')
      .filter((l) => l.includes('await ') && l.includes('getByText("X")'))
      .map((l) => l.trim())
  it('compiles each gesture to its Playwright call', () => {
    expect(body({ action: 'click', target: t, double: true })).toEqual([
      'await page.getByText("X").dblclick()',
    ])
    expect(body({ action: 'click', target: t, button: 'right' })).toEqual([
      'await page.getByText("X").click({ button: "right" })',
    ])
    expect(body({ action: 'hover', target: t })).toEqual(['await page.getByText("X").hover()'])
    expect(body({ action: 'scrollTo', target: t })).toEqual([
      'await page.getByText("X").scrollIntoViewIfNeeded()',
    ])
    expect(body({ action: 'drag', target: t, to: { by: 'text', text: 'Bin' } })).toEqual([
      'await page.getByText("X").dragTo(page.getByText("Bin"))',
    ])
    expect(body({ action: 'fill', target: t, value: 'ab', sequentially: true })).toEqual([
      'await page.getByText("X").fill("")',
      'await page.getByText("X").pressSequentially("ab")',
    ])
    expect(body({ action: 'select', target: t, options: ['a', '{{S}}'] })).toEqual([
      'await page.getByText("X").selectOption(["a", process.env.ALLGREEN_S ?? ""])',
    ])
  })
})

describe('the last one, the one that contains', () => {
  it('filters by text first, then takes the last one', () => {
    expect(compileTarget({ by: 'role', role: 'row', hasText: 'Order 42', last: true })).toBe(
      'page.getByRole("row").filter({ hasText: "Order 42" }).last()',
    )
    expect(compileTarget({ by: 'role', role: 'row', hasText: 'A', nth: 2 })).toBe(
      'page.getByRole("row").filter({ hasText: "A" }).nth(1)',
    )
  })
})

describe('phase 1 checks', () => {
  const t = { by: 'text', text: 'X' } as const
  const lines = (step: Plan['steps'][number]) =>
    compile(plan([step]))
      .split('\n')
      .filter((l) => l.includes('await expect'))
      .map((l) => l.trim())
  it.each([
    [{ action: 'expectAttached', target: t }, 'await expect(page.getByText("X")).toBeAttached()'],
    [
      { action: 'expectEnabled', target: t, not: true },
      'await expect(page.getByText("X")).not.toBeEnabled()',
    ],
    [{ action: 'expectDisabled', target: t }, 'await expect(page.getByText("X")).toBeDisabled()'],
    [{ action: 'expectChecked', target: t }, 'await expect(page.getByText("X")).toBeChecked()'],
    [{ action: 'expectEditable', target: t }, 'await expect(page.getByText("X")).toBeEditable()'],
    [{ action: 'expectEmpty', target: t }, 'await expect(page.getByText("X")).toBeEmpty()'],
    [{ action: 'expectFocused', target: t }, 'await expect(page.getByText("X")).toBeFocused()'],
    [
      { action: 'expectInViewport', target: t },
      'await expect(page.getByText("X")).toBeInViewport()',
    ],
    [
      { action: 'expectText', target: t, text: 'Hi' },
      'await expect(page.getByText("X")).toContainText("Hi")',
    ],
    [
      { action: 'expectText', target: t, text: 'Hi', exact: true, not: true },
      'await expect(page.getByText("X")).not.toHaveText("Hi")',
    ],
    [
      { action: 'expectCount', target: t, count: 3 },
      'await expect(page.getByText("X")).toHaveCount(3)',
    ],
    [
      { action: 'expectAttribute', target: t, name: 'href', value: '/a' },
      'await expect(page.getByText("X")).toHaveAttribute("href", "/a")',
    ],
    [
      { action: 'expectUrl', path: '/a.b?c', exact: true },
      'await expect(page).toHaveURL(new RegExp("^https?://[^/]+\\\\/a\\\\.b\\\\?c$"))',
    ],
    [
      { action: 'expectTitle', text: 'Shop', exact: true },
      'await expect(page).toHaveTitle("Shop")',
    ],
    [
      { action: 'expectValue', target: t, values: ['a', 'b'] },
      'await expect(page.getByText("X")).toHaveValues(["a", "b"])',
    ],
  ] as [Plan['steps'][number], string][])('%o', (step, line) => {
    expect(lines(step)).toEqual([line])
  })
  it('never puts a secret where a failed check would print it', () => {
    for (const step of [
      { action: 'expectText', target: t, text: '{{CODE}}' },
      { action: 'expectAttribute', target: t, name: 'value', value: '{{CODE}}' },
      { action: 'expectValue', target: t, values: ['a', '{{CODE}}'] },
    ] as Plan['steps']) {
      const [line] = lines(step)
      expect(line).toContain('expect.poll(')
      expect(line).toContain('process.env.ALLGREEN_CODE')
      expect(line).toContain('message: "')
    }
  })
})

describe('looks', () => {
  const t = { by: 'text', text: 'X' } as const
  const lines = (step: Plan['steps'][number]) =>
    compile(plan([step]))
      .split('\n')
      .filter((l) => /await (expect|page|.*screenshot)/.test(l) && !l.includes('test.step'))
      .map((l) => l.trim())
  it('compiles a page look with its options', () => {
    expect(
      lines({
        action: 'expectPageLook',
        name: 'Home v1.2',
        full: true,
        mask: [t],
        tolerance: 'strict',
      }),
    ).toEqual([
      'await expect(page).toHaveScreenshot("Home-v1-2.png", { fullPage: true, mask: [page.getByText("X")], maxDiffPixels: 0, threshold: 0 })',
    ])
    expect(lines({ action: 'expectPageLook', name: 'Home' })).toEqual([
      'await expect(page).toHaveScreenshot("Home.png", { maxDiffPixelRatio: 0.01 })',
    ])
  })
  it('compiles an element look', () => {
    expect(lines({ action: 'expectLook', target: t, name: 'Cart', tolerance: 'loose' })).toEqual([
      'await expect(page.getByText("X")).toHaveScreenshot("Cart.png", { maxDiffPixelRatio: 0.05 })',
    ])
  })
  it('takes a screenshot of the whole page or of an element', () => {
    const full = compile(plan([{ action: 'screenshot', name: 'A', full: true }]))
    expect(full).toContain(
      'await shoot((o) => page.screenshot({ ...o, fullPage: true }), "capture-0")',
    )
    expect(compile(plan([{ action: 'screenshot', name: 'A', target: t }]))).toContain(
      'await shoot((o) => page.getByText("X").screenshot({ ...o }), "capture-0")',
    )
    // WebP first; PNG past its 16 383 pixels a side, when WebKit writes nothing or Chromium cannot encode
    expect(full).toContain('take({ path: webp, type: "webp", quality: 80 })')
    expect(full).toContain('if (/encode/i.test(String(e))) return false; throw e')
    expect(full).toContain('return { path: png, contentType: "image/png" }')
  })
})

describe('step by step', () => {
  it('asks before each step, with no time limit on the plan', () => {
    const src = compilePlan({
      isLoginPlan: false,
      plan: plan([
        { action: 'goto', path: '/' },
        { action: 'fill', target: { by: 'label', text: 'Pwd' }, value: '{{PWD}}' },
      ]),
      locale: 'en',
      importFrom: FROM,
      stepByStep: true,
    })
    expect(src).toContain('test.setTimeout(0)')
    expect(src).toContain('await gate(0, 2, "Go to /")')
    expect(src).toContain('await gate(1, 2, "Fill \\"Pwd\\" with ••••")')
    expect(src).toContain('process.env.ALLGREEN_STEP_URL')
    expect(compile(plan([{ action: 'goto', path: '/' }]))).not.toContain('gate(')
  })
})

describe('phase 2a', () => {
  const t = { by: 'text', text: 'X' } as const
  const lines = (step: Plan['steps'][number]) =>
    compile(plan([step]))
      .split('\n')
      .filter((l) => l.trim().startsWith('await ') && !l.includes('test.step'))
      .map((l) => l.trim())
  it.each([
    [{ action: 'goBack' }, 'await page.goBack()'],
    [{ action: 'goForward' }, 'await page.goForward()'],
    [{ action: 'reload' }, 'await page.reload()'],
    [{ action: 'focus', target: t }, 'await page.getByText("X").focus()'],
    [
      { action: 'tap', target: t },
      'await (test.info().project.use.hasTouch ? page.getByText("X").tap() : page.getByText("X").click())',
    ],
    [
      { action: 'scroll', direction: 'down', screens: 2 },
      'await page.evaluate((n) => window.scrollBy(0, n * window.innerHeight), 2)',
    ],
    [
      { action: 'scroll', direction: 'up', screens: 1 },
      'await page.evaluate((n) => window.scrollBy(0, n * window.innerHeight), -1)',
    ],
    [
      { action: 'waitFor', target: t, state: 'hidden', seconds: 30 },
      'await page.getByText("X").waitFor({ state: "hidden", timeout: 30000 })',
    ],
  ] as [Plan['steps'][number], string][])('%o', (step, line) => {
    expect(lines(step)).toEqual([line])
  })
  it("grows the test's time limit by a wait until, and keeps none (step by step) as none", () => {
    expect(
      compile(plan([{ action: 'waitFor', target: t, state: 'visible', seconds: 90 }])),
    ).toContain('if (test.info().timeout) test.setTimeout(test.info().timeout + 90000)')
  })
  it.each([
    [{ by: 'alt', text: 'Logo' }, 'page.getByAltText("Logo")'],
    [{ by: 'title', text: 'Help', exact: true }, 'page.getByTitle("Help", { exact: true })'],
    [{ by: 'testId', text: 'cart' }, 'page.getByTestId("cart")'],
    [{ by: 'css', text: 'div.card >> nth=0' }, 'page.locator("div.card >> nth=0")'],
  ] as [Parameters<typeof compileTarget>[0], string][])('names %o', (target, code) => {
    expect(compileTarget(target)).toBe(code)
  })
})

describe('phase 2b', () => {
  const t = { by: 'text', text: 'X' } as const
  const src = (steps: Plan['steps']) => compile(plan(steps))
  it('follows a tab the click opens, and goes back to the first', () => {
    const s = src([{ action: 'click', target: t, opensTab: true }, { action: 'firstTab' }])
    expect(s).toContain('async ({ page: firstPage, context }) => {')
    expect(s).toContain('let page = firstPage')
    expect(s).toContain('const opening = context.waitForEvent("page")')
    expect(s).toContain('page = await opening')
    expect(s).toContain('page = firstPage')
  })
  it('passes testInfo to a login plan as the second argument, never as a fixture', () => {
    const s = compilePlan({
      isLoginPlan: true,
      plan: plan([{ action: 'click', target: t, opensTab: true }]),
      locale: 'en',
      importFrom: '@playwright/test',
    })
    expect(s).toContain('async ({ page: firstPage, context }, testInfo) => {')
  })
  it('keeps a plain plan as it was', () => {
    expect(src([{ action: 'click', target: t }])).toContain('async ({ page }) => {')
  })
  it('keeps the file a click downloads, its name checked', () => {
    const s = src([{ action: 'click', target: t, download: { name: 'report' } }])
    expect(s).toContain('const downloading = page.waitForEvent("download")')
    expect(s).toContain('if (!name.includes("report"))')
    expect(s).toContain(
      'await test.info().attach("allgreen-download:0", { path: await download.path() })',
    )
    // the name apart: a long one never makes a file path
    expect(s).toContain('await test.info().attach("allgreen-download-name:0", { body: name })')
  })
  it('answers the next dialog and checks the last one', () => {
    const s = src([
      { action: 'dialog', accept: true, answer: 'Bob' },
      { action: 'expectDialog', text: 'Sure?' },
    ])
    expect(s).toContain('context.on("dialog"')
    // a "leave this page?" prompt is accepted, as Playwright does without a handler
    expect(s).toContain('if (d.type() === "beforeunload") return d.accept()')
    expect(s).toContain('dialogs.next.push({ accept: true, answer: "Bob" })')
    expect(s).toContain(
      'await expect.poll(() => dialogs.last, { message: "dialog message" }).toContain("Sure?")',
    )
  })
  it.each([
    [
      { ...t, frame: { title: 'Pay "now"' } },
      'page.locator("iframe[title=\\"Pay \\\\\\"now\\\\\\"\\"]").contentFrame().getByText("X")',
    ],
    [{ ...t, frame: { nth: 2 } }, 'page.locator("iframe").nth(1).contentFrame().getByText("X")'],
  ] as [Parameters<typeof compileTarget>[0], string][])('finds %o in its frame', (target, code) => {
    expect(compileTarget(target)).toBe(code)
  })
})

describe('phase 2c', () => {
  const t = { by: 'text', text: 'X' } as const
  const banner = {
    shows: { by: 'text', text: 'We use cookies' },
    close: { by: 'role', role: 'button', name: 'Accept' },
  } as const
  const src = (extra: object) =>
    compilePlan({
      isLoginPlan: false,
      plan: plan([{ action: 'click', target: t }]),
      locale: 'en',
      importFrom: '@playwright/test',
      ...extra,
    })
  it('closes a banner whenever it shows', () => {
    const s = src({ banners: [banner] })
    expect(s).toContain(
      'await p.addLocatorHandler(p.getByText("We use cookies"), async () => { await p.getByRole("button", { name: "Accept" }).click() })',
    )
    expect(s).toContain('await closeBanners(page)')
  })
  it('closes a banner in a tab a click opens too', () => {
    const s = compilePlan({
      isLoginPlan: false,
      plan: plan([{ action: 'click', target: t, opensTab: true }]),
      locale: 'en',
      importFrom: '@playwright/test',
      banners: [banner],
    })
    expect(s).toContain('const closeBanners = async (p: typeof firstPage) => {')
    expect(s).toContain('context.on("page", (p) => void closeBanners(p))')
  })
  it('fails the step in which the page had an error', () => {
    const s = src({ pageErrors: true })
    expect(s).toContain('page.context().on("weberror", (e) => pageErrors.push(e.error().message))')
    expect(s).toContain(
      'if (pageErrors.length) throw new Error("allgreen:pageError " + JSON.stringify(pageErrors[0]))',
    )
    expect(s).toContain('await page.evaluate(() => 0).catch(() => {})')
    expect(src({})).not.toContain('pageErrors')
  })
})

describe('network recording', () => {
  const steps = plan([{ action: 'goto', path: '/' }])
  const recorded = (har: 'all' | 'failed', isLoginPlan = false) =>
    compilePlan({ isLoginPlan, plan: steps, locale: 'en', importFrom: FROM, har })
  it('keeps the network of a failed test only, unless every plan keeps it', () => {
    const failed = recorded('failed')
    expect(failed).toContain('import { rm } from "node:fs/promises"')
    expect(failed).toContain(
      'if (testInfo.status === testInfo.expectedStatus) await rm(path, { force: true })',
    )
    expect(recorded('all')).not.toContain('await rm(path')
    expect(ts.transpileModule(failed, { reportDiagnostics: true }).diagnostics).toEqual([])
  })
  it('records the network when asked', () => {
    for (const isLoginPlan of [false, true]) {
      const source = recorded('all', isLoginPlan)
      expect(source).toContain('test.use({ contextOptions:')
      expect(source).toContain('recordHar: { path, content: "embed", mode: "full" }')
      expect(source).toContain('const path = testInfo.outputPath("network.har")')
      expect(source).toContain('testInfo.attachments.push({ name: "har"')
      expect(ts.transpileModule(source, { reportDiagnostics: true }).diagnostics).toEqual([])
    }
  })
  it('compiles plans without network recording as before', () => {
    expect(compile(steps)).not.toContain('recordHar')
  })
})
