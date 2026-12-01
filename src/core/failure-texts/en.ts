import type { Failure, FailureCode } from '../failures.js'

type Texts = Record<FailureCode, (p: Failure['params']) => string>

/** The state checks' sentences: "is not enabled", or with `not` "is still enabled". */
function states(p: Failure['params']): Record<string, string | false> {
  const w = p.what
  const out: Record<string, string | false> = {}
  for (const [check, state] of Object.entries({
    expectAttached: 'in the page',
    expectEnabled: 'enabled',
    expectDisabled: 'disabled',
    expectChecked: 'checked',
    expectEditable: 'editable',
    expectEmpty: 'empty',
    expectInViewport: 'on screen without scrolling',
  }))
    out[check] = !!w && (p.not ? `“${w}” is still ${state}.` : `“${w}” is not ${state}.`)
  out.expectFocused =
    !!w && (p.not ? `“${w}” still has the focus.` : `“${w}” does not have the focus.`)
  return out
}

/** A share (0..1) as a percentage, one decimal at most. */
const percent = (share: number): string => `${Math.round(share * 1000) / 10}%`

export const texts: Texts = {
  notFound: () => 'No element matches: check its text or its kind of element on the page.',
  ambiguous: (p) =>
    `${p.count} elements match: say which one (its position, or the area it is in).`,
  expectationFailed: (p) =>
    ({
      expectVisible: p.what && `“${p.what}” is not shown on the page.`,
      expectHidden: p.what && `“${p.what}” is still shown on the page.`,
      expectUrl:
        p.expected &&
        (p.received
          ? `The page address was ${p.received}: it does not contain ${p.expected}.`
          : `The page address does not contain ${p.expected}.`),
      expectDialog:
        p.expected &&
        (p.received
          ? `The last dialog said “${p.received}”: it does not contain “${p.expected}”.`
          : `No dialog showed, so none said “${p.expected}”.`),
      expectTitle:
        p.expected &&
        (p.received !== undefined
          ? `The page title was “${p.received}”: it does not contain “${p.expected}”.`
          : `The page title does not contain “${p.expected}”.`),
      expectValue:
        p.expected !== undefined &&
        p.received !== undefined &&
        `The field holds “${p.received}” instead of “${p.expected}”.`,
      expectText:
        p.what &&
        p.expected !== undefined &&
        (p.not
          ? `“${p.what}” still ${p.exact ? 'has exactly' : 'contains'} “${p.expected}”.`
          : p.received !== undefined
            ? p.exact
              ? `“${p.what}” shows “${p.received}” instead of “${p.expected}”.`
              : `“${p.what}” shows “${p.received}”: it does not contain “${p.expected}”.`
            : `“${p.what}” does not ${p.exact ? 'have exactly' : 'contain'} “${p.expected}”.`),
      expectCount:
        p.what &&
        (p.not
          ? `Exactly ${p.expected} elements match “${p.what}”.`
          : p.received !== undefined
            ? `${p.received} elements match “${p.what}” instead of ${p.expected}.`
            : `The number of elements matching “${p.what}” is not ${p.expected}.`),
      expectAttribute:
        p.what &&
        p.name &&
        (p.not
          ? `“${p.what}” still has its “${p.name}” attribute set to “${p.expected}”.`
          : p.received !== undefined
            ? `“${p.what}” has its “${p.name}” attribute set to “${p.received}” instead of “${p.expected}”.`
            : `“${p.what}” does not have its “${p.name}” attribute set to “${p.expected}”.`),
      ...states(p),
    })[String(p.check)] || 'The check did not pass: the page is not in the expected state.',
  lookChanged: (p) =>
    p.changed === undefined
      ? 'The look changed.'
      : `The look changed: ${percent(Number(p.changed))} of the area differs.`,
  lookUnstable: () => 'The page kept changing: add the areas that change to the areas to ignore.',
  lookSize: (p) => `The size is not the same: ${p.received} instead of ${p.expected}.`,
  siteUnreachable: (p) =>
    `The site cannot be reached at ${p.url}: check that it is running and the address is right.`,
  timeout: () => 'The step took too long and was stopped.',
  stillShown: () => 'The element was still shown when the time ran out.',
  noDownload: () => 'The click did not download a file.',
  browserNotInstalled: (p) =>
    `${p.browser} is not installed on this computer: install it, or choose Chromium in the project settings.`,
  pageError: (p) => `The page had an error: “${p.message}”.`,
  noTab: () => 'The click did not open a new tab.',
  downloadName: (p) =>
    `The file downloaded is named “${p.received}”, without “${p.expected}” in its name.`,
  badCode: () =>
    'The element’s code in the page is not valid: check it, or recognize the element another way.',
  unknown: () => 'The step failed with an unexpected error (details below).',
}
