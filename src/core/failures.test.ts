import { describe, expect, test } from 'vitest'
import { classifyFailure, failureText, type Failure } from './failures.js'
import { checkParams } from './results.js'

// Real Playwright 1.65.1 error messages (JSON reporter, ANSI codes kept), captured on the demo site.
const STRICT_MODE =
  "Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Add to cart' }) resolved to 3 elements:\n    1) <button type=\"button\">Add to cart</button> aka getByRole('region', { name: 'Product A' }).getByRole('button', { name: 'Add to cart' })\n    2) <button type=\"button\">Add to cart</button> aka getByRole('region', { name: 'Product B' }).getByRole('button', { name: 'Add to cart' })\n    3) <button type=\"button\">Add to cart</button> aka getByRole('region', { name: 'Product C' }).getByRole('button', { name: 'Add to cart' })\n\nCall log:\n\u001b[2m  - waiting for getByRole('button', { name: 'Add to cart' })\u001b[22m\n"
const REFUSED_CHROMIUM =
  'Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:59999/\nCall log:\n\u001b[2m  - navigating to "http://127.0.0.1:59999/", waiting until "load"\u001b[22m\n'
const REFUSED_FIREFOX =
  'Error: page.goto: NS_ERROR_CONNECTION_REFUSED\nCall log:\n\u001b[2m  - navigating to "http://127.0.0.1:59999/", waiting until "load"\u001b[22m\n'
const REFUSED_WEBKIT =
  'Error: page.goto: Could not connect to 127.0.0.1: Connection refused\nCall log:\n\u001b[2m  - navigating to "http://127.0.0.1:59999/", waiting until "load"\u001b[22m\n'
const UNRESOLVED_WEBKIT =
  'Error: page.goto: Error resolving \u201cnope.invalid\u201d: Name or service not known\nCall log:\n\u001b[2m  - navigating to "http://nope.invalid/", waiting until "load"\u001b[22m\n'
const NOT_VISIBLE =
  "Error: \u001b[2mexpect(\u001b[22m\u001b[31mlocator\u001b[39m\u001b[2m).\u001b[22mtoBeVisible\u001b[2m(\u001b[22m\u001b[2m)\u001b[22m failed\n\nLocator: getByText('Nope')\nExpected: visible\nTimeout: 2000ms\nError: element(s) not found\n\nCall log:\n\u001b[2m  - Expect \"toBeVisible\" getByText('Nope') with timeout 2000ms\u001b[22m\n\u001b[2m  - waiting for getByText('Nope')\u001b[22m\n"
const SECRET_VALUE_MISMATCH =
  'Error: value matches secret PASSWORD\n\nvalue matches secret PASSWORD\n\n\u001b[2mexpect(\u001b[22m\u001b[31mreceived\u001b[39m\u001b[2m).\u001b[22mtoBe\u001b[2m(\u001b[22m\u001b[32mexpected\u001b[39m\u001b[2m) // Object.is equality\u001b[22m\n\nExpected: \u001b[32mtrue\u001b[39m\nReceived: \u001b[31mfalse\u001b[39m\n\nCall Log:\n- Timeout 2000ms exceeded while waiting on the predicate'
const CLICK_NOT_FOUND =
  "TimeoutError: locator.click: Timeout 3000ms exceeded.\nCall log:\n\u001b[2m  - waiting for getByRole('button', { name: 'Nope' })\u001b[22m\n"
const NOT_FILLABLE =
  'Error: locator.fill: Error: Element is not an <input>, <textarea>, <select> or [contenteditable] and does not have a role allowing [aria-readonly]\nCall log:\n\u001b[2m  - waiting for getByRole(\'button\', { name: \'Sign in\' })\u001b[22m\n\u001b[2m    - locator resolved to <button type="submit">Sign in</button>\u001b[22m\n\u001b[2m    - fill("s3cret-VALUE")\u001b[22m\n\u001b[2m  - attempting fill action\u001b[22m\n\u001b[2m    - waiting for element to be visible, enabled and editable\u001b[22m\n'

describe('classifyFailure', () => {
  test('strict mode violation is ambiguous with the element count', () => {
    expect(classifyFailure(STRICT_MODE)).toEqual({ code: 'ambiguous', params: { count: 3 } })
  })

  test('refused connection is siteUnreachable with the url (chromium, firefox and webkit)', () => {
    for (const raw of [REFUSED_CHROMIUM, REFUSED_FIREFOX, REFUSED_WEBKIT])
      expect(classifyFailure(raw)).toEqual({
        code: 'siteUnreachable',
        params: { url: 'http://127.0.0.1:59999/' },
      })
  })

  test('unresolvable host on webkit is siteUnreachable with the url', () => {
    expect(classifyFailure(UNRESOLVED_WEBKIT)).toEqual({
      code: 'siteUnreachable',
      params: { url: 'http://nope.invalid/' },
    })
  })

  test('failed toBeVisible is expectationFailed', () => {
    expect(classifyFailure(NOT_VISIBLE).code).toBe('expectationFailed')
    expect(classifyFailure(SECRET_VALUE_MISMATCH).code).toBe('expectationFailed')
  })

  test('a code in the page Playwright cannot read is badCode', () => {
    const raw =
      'Error: locator.click: Unexpected token "[" while parsing css selector "a[". Did you mean to CSS.escape it?'
    expect(classifyFailure(raw)).toEqual({ code: 'badCode', params: {} })
  })

  test('a wait until it disappears that ran out is stillShown', () => {
    const raw =
      'TimeoutError: locator.waitFor: Timeout 1000ms exceeded.\nCall log:\n  - waiting for getByText(\'Loading…\') to be hidden\n    11 × locator resolved to visible <p id="spinner">Loading…</p>\n\n'
    expect(classifyFailure(raw)).toEqual({ code: 'stillShown', params: {} })
  })

  test('action timeout while no element resolved is notFound', () => {
    expect(classifyFailure(CLICK_NOT_FOUND)).toEqual({ code: 'notFound', params: {} })
  })

  test('other errors are unknown', () => {
    expect(classifyFailure(NOT_FILLABLE).code).toBe('unknown')
  })
})

describe('failureText', () => {
  const failure = (code: Failure['code'], params: Failure['params'] = {}): Failure => ({
    stepIndex: 1,
    code,
    params,
    raw: '',
  })

  test('ambiguous', () => {
    expect(failureText(failure('ambiguous', { count: 3 }), 'en')).toBe(
      '3 elements match: say which one (its position, or the area it is in).',
    )
    expect(failureText(failure('ambiguous', { count: 3 }), 'fr')).toBe(
      '3 éléments correspondent\u00a0: précisez lequel (sa position, ou la zone où il se trouve).',
    )
  })

  test('siteUnreachable names the url', () => {
    expect(failureText(failure('siteUnreachable', { url: 'http://x.test/' }), 'en')).toContain(
      'http://x.test/',
    )
    expect(failureText(failure('siteUnreachable', { url: 'http://x.test/' }), 'fr')).toContain(
      'http://x.test/',
    )
  })

  test('every code has a phrase in both locales', () => {
    for (const code of [
      'notFound',
      'ambiguous',
      'expectationFailed',
      'siteUnreachable',
      'timeout',
      'unknown',
    ] as const)
      for (const locale of ['en', 'fr'] as const)
        expect(failureText(failure(code), locale)).toMatch(/\w/)
  })
})

describe('classifyFailure ANSI handling', () => {
  test('ignores colour codes in the raw message', () => {
    const raw =
      '\u001b[31mError:\u001b[39m locator.click: Timeout 5000ms exceeded.\n  - waiting for \u001b[2mgetByRole\u001b[22m'
    expect(classifyFailure(raw).code).toBe('notFound')
  })
})

// Real shape of Playwright's message for a failed toHaveURL (1.65.1).
const URL_MISMATCH =
  'Error: expect(page).toHaveURL(expected) failed\n\nExpected pattern: /\\/shop\\.html/\nReceived string:  "http://127.0.0.1:4173/login.html"\nTimeout: 5000ms\n'

describe('a failed check says what was expected and what was there', () => {
  const failed = (params: Failure['params']): Failure => ({
    stepIndex: 1,
    code: 'expectationFailed',
    params,
    raw: '',
  })
  test('the element looked for, by its text', () => {
    const params = checkParams(
      { action: 'expectVisible', target: { by: 'text', text: 'Free delivery' } },
      NOT_VISIBLE,
      {},
    )
    expect(failureText(failed(params), 'en')).toBe('“Free delivery” is not shown on the page.')
    expect(failureText(failed(params), 'fr')).toBe(
      '«\u00a0Free delivery\u00a0» n’est pas affiché sur la page.',
    )
  })
  test('the address received against the one expected', () => {
    const params = checkParams({ action: 'expectUrl', path: '/shop.html' }, URL_MISMATCH, {})
    expect(params).toMatchObject({ received: 'http://127.0.0.1:4173/login.html' })
    expect(failureText(failed(params), 'fr')).toBe(
      'L’adresse de la page était http://127.0.0.1:4173/login.html\u00a0: elle ne contient pas /shop.html.',
    )
  })
  test('a secret is never written out, expected or received', () => {
    const params = checkParams(
      { action: 'expectValue', target: { by: 'label', text: 'Code' }, value: '{{CODE}}' },
      'Error: expect(locator).toHaveValue(expected) failed\n\nExpected string: "s3cret"\nReceived string: "s3cret-old"\n',
      { CODE: 's3cret' },
    )
    expect(JSON.stringify(params)).not.toContain('s3cret')
  })
  test('a step that is not a check, or no step, keeps the general sentence', () => {
    expect(
      checkParams({ action: 'click', target: { by: 'text', text: 'x' } }, NOT_VISIBLE, {}),
    ).toEqual({})
    expect(failureText(failed({}), 'en')).toBe(
      'The check did not pass: the page is not in the expected state.',
    )
  })
})

describe('phase 1 checks say what was expected and what was there', () => {
  const failed = (params: Failure['params']): Failure => ({
    stepIndex: 1,
    code: 'expectationFailed',
    params,
    raw: '',
  })
  const t = { by: 'text', text: 'Total' } as const
  const say = (step: Parameters<typeof checkParams>[0], raw: string, secrets = {}) => {
    const p = checkParams(step, raw, secrets)
    return [failureText(failed(p), 'en'), failureText(failed(p), 'fr')]
  }
  test('a text', () => {
    expect(
      say(
        { action: 'expectText', target: t, text: '3 items' },
        'Error: expect(locator).toContainText(expected) failed\n\nExpected substring: "3 items"\nReceived string: "2 items"\n',
      ),
    ).toEqual([
      '“Total” shows “2 items”: it does not contain “3 items”.',
      '« Total » affiche « 2 items » : il ne contient pas « 3 items ».',
    ])
    expect(
      say(
        { action: 'expectText', target: t, text: '3 items', not: true },
        'Error: expect(locator).not.toContainText(expected) failed\n',
      ),
    ).toEqual(['“Total” still contains “3 items”.', '« Total » contient toujours « 3 items ».'])
  })
  test('a count', () => {
    expect(
      say(
        { action: 'expectCount', target: t, count: 3 },
        'Error: expect(locator).toHaveCount(expected) failed\n\nExpected: 3\nReceived: 2\n',
      ),
    ).toEqual([
      '2 elements match “Total” instead of 3.',
      '2 éléments correspondent à « Total » au lieu de 3.',
    ])
  })
  test('a state, and its opposite', () => {
    expect(
      say({ action: 'expectEnabled', target: t }, 'Error: expect(locator).toBeEnabled() failed\n'),
    ).toEqual(['“Total” is not enabled.', '« Total » n’est pas activé.'])
    expect(
      say(
        { action: 'expectChecked', target: t, not: true },
        'Error: expect(locator).not.toBeChecked() failed\n',
      ),
    ).toEqual(['“Total” is still checked.', '« Total » est toujours coché.'])
  })
  test('an attribute', () => {
    expect(
      say(
        { action: 'expectAttribute', target: t, name: 'href', value: '/a' },
        'Error: expect(locator).toHaveAttribute(expected) failed\n\nExpected string: "/a"\nReceived string: "/b"\n',
      ),
    ).toEqual([
      '“Total” has its “href” attribute set to “/b” instead of “/a”.',
      '« Total » a l’attribut « href » à « /b » au lieu de « /a ».',
    ])
  })
  test('a secret text is never written out', () => {
    const p = checkParams(
      { action: 'expectText', target: t, text: '{{CODE}}' },
      'Error: expect.poll(…) failed\nExpected: true\nReceived: false\n\ns3cret\n',
      { CODE: 's3cret' },
    )
    expect(JSON.stringify(p)).not.toContain('s3cret')
  })
})

describe('the opposite of a check', () => {
  test('fails as a check, not as an unexpected error', () => {
    expect(
      classifyFailure(
        "Error: expect(locator).not.toBeChecked() failed\n\nLocator: getByLabel('N')\n",
      ),
    ).toEqual({ code: 'expectationFailed', params: {} })
  })
})

describe('phase 2b', () => {
  test('no download, no tab, a wrong file name', () => {
    expect(
      classifyFailure(
        'TimeoutError: page.waitForEvent: Timeout 10000ms exceeded while waiting for event "download"',
      ).code,
    ).toBe('noDownload')
    expect(
      classifyFailure(
        'TimeoutError: browserContext.waitForEvent: Timeout 10000ms exceeded while waiting for event "page"',
      ).code,
    ).toBe('noTab')
    const wrong = classifyFailure(
      'Error: allgreen:downloadName {"expected":"pdf","received":"a.txt"}',
    )
    expect(wrong).toEqual({ code: 'downloadName', params: { expected: 'pdf', received: 'a.txt' } })
    expect(failureText({ stepIndex: 0, raw: '', ...wrong }, 'fr')).toBe(
      'Le fichier téléchargé s’appelle « a.txt », sans « pdf » dans son nom.',
    )
  })
})

describe('phase 2c', () => {
  test('an error in the page', () => {
    const f = classifyFailure('Error: allgreen:pageError "x is not defined"')
    expect(f).toEqual({ code: 'pageError', params: { message: 'x is not defined' } })
    // whatever the message says
    expect(
      classifyFailure('Error: allgreen:pageError "net::ERR_FAILED in strict mode violation"').code,
    ).toBe('pageError')
    expect(failureText({ stepIndex: 0, raw: '', ...f }, 'fr')).toBe(
      'La page a eu une erreur : « x is not defined ».',
    )
  })
})

describe('simulated conditions', () => {
  test('Chrome or Edge missing on the computer', () => {
    const f = classifyFailure(
      'Error: browserType.launch: Chromium distribution \'msedge\' is not found at /opt/microsoft/msedge/msedge\nRun "npx playwright install msedge"',
    )
    expect(f).toEqual({ code: 'browserNotInstalled', params: { browser: 'Microsoft Edge' } })
    expect(failureText({ stepIndex: null, raw: '', ...f }, 'fr')).toBe(
      'Microsoft Edge n’est pas installé sur cet ordinateur : installez-le, ou choisissez Chromium dans les réglages du projet.',
    )
  })
})
