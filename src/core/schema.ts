import { z, type ZodError } from 'zod'
import type { Page } from '@playwright/test'

/** Browser engines Playwright can drive. */
export const BrowserNameSchema = z.enum(['chromium', 'firefox', 'webkit'])
/** A browser engine name. */
export type BrowserName = z.infer<typeof BrowserNameSchema>

/** Name of a secret: upper-case letters, digits and underscores, starting with a letter. */
export const SecretNameSchema = z
  .string()
  .regex(/^[A-Z][A-Z0-9_]*$/, 'Secret name must match [A-Z][A-Z0-9_]*')
/** A secret name. */
export type SecretName = z.infer<typeof SecretNameSchema>

/** Device name: 'Desktop' or a key of Playwright's device catalog (the catalog check lives in loadProject, to keep this module browser-safe). */
export const DeviceNameSchema = z.string().min(1)

/** Closed list of ARIA roles accepted by Playwright's getByRole. */
export const ARIA_ROLES = [
  'alert',
  'alertdialog',
  'application',
  'article',
  'banner',
  'blockquote',
  'button',
  'caption',
  'cell',
  'checkbox',
  'code',
  'columnheader',
  'combobox',
  'complementary',
  'contentinfo',
  'definition',
  'deletion',
  'dialog',
  'directory',
  'document',
  'emphasis',
  'feed',
  'figure',
  'form',
  'generic',
  'grid',
  'gridcell',
  'group',
  'heading',
  'img',
  'insertion',
  'link',
  'list',
  'listbox',
  'listitem',
  'log',
  'main',
  'marquee',
  'math',
  'meter',
  'menu',
  'menubar',
  'menuitem',
  'menuitemcheckbox',
  'menuitemradio',
  'navigation',
  'none',
  'note',
  'option',
  'paragraph',
  'presentation',
  'progressbar',
  'radio',
  'radiogroup',
  'region',
  'row',
  'rowgroup',
  'rowheader',
  'scrollbar',
  'search',
  'searchbox',
  'separator',
  'slider',
  'spinbutton',
  'status',
  'strong',
  'subscript',
  'superscript',
  'switch',
  'tab',
  'table',
  'tablist',
  'tabpanel',
  'term',
  'textbox',
  'time',
  'timer',
  'toolbar',
  'tooltip',
  'tree',
  'treegrid',
  'treeitem',
] as const satisfies readonly AriaRole[]
/** An ARIA role as accepted by `page.getByRole`. */
export const AriaRoleSchema = z.enum(ARIA_ROLES)
/** An ARIA role. */
export type AriaRole = Parameters<Page['getByRole']>[0]

/** Max number of nested `within` levels on a target. */
export const MAX_WITHIN_DEPTH = 3

const common = {
  exact: z.boolean().optional(),
  nth: z.number().int().min(1).optional(),
  /** The last of several (instead of `nth`). */
  last: z.literal(true).optional(),
  /** Only those that contain this text somewhere inside (a row, a card…). */
  hasText: z.string().min(1).optional(),
  /** Inside an embedded frame (a payment form…): the one with this title, or the nth of the page. */
  frame: z
    .union([
      z.strictObject({ title: z.string().min(1) }),
      z.strictObject({ nth: z.number().int().min(1).max(20) }),
    ])
    .optional(),
}

const withinDepth = (t: { within?: { within?: unknown } | undefined }): number =>
  t.within ? 1 + withinDepth(t.within as typeof t) : 0

/** How to find an element: by ARIA role or by visible text, optionally narrowed by `nth` and a parent `within`. */
export const TargetSchema: z.ZodType<Target> = z.lazy(() =>
  z
    .union([
      z.strictObject({
        by: z.literal('role'),
        role: AriaRoleSchema,
        name: z.string().optional(),
        ...common,
        within: TargetSchema.optional(),
      }),
      z.strictObject({
        by: z.enum(['label', 'text', 'placeholder', 'alt', 'title', 'testId', 'css']),
        text: z.string().min(1),
        ...common,
        within: TargetSchema.optional(),
      }),
    ])
    .refine(
      (t) => withinDepth(t) <= MAX_WITHIN_DEPTH,
      `within nests at most ${MAX_WITHIN_DEPTH} levels`,
    )
    .refine((t) => !(t.last && t.nth !== undefined), {
      message: 'The last one, or one by its position: not both',
      path: ['nth'],
    }),
)
/** A target (see {@link TargetSchema}). */
export type Target = (
  | { by: 'role'; role: AriaRole; name?: string | undefined }
  | { by: 'label' | 'text' | 'placeholder' | 'alt' | 'title' | 'testId' | 'css'; text: string }
) & {
  exact?: boolean | undefined
  nth?: number | undefined
  last?: true | undefined
  hasText?: string | undefined
  within?: Target | undefined
  frame?: { title: string } | { nth: number } | undefined
}

const path = z.string().regex(/^\//, 'Path must start with /')

/** A file of the project's `allgreen/files/` folder, by name: never a path. */
export const FileNameSchema = z
  .string()
  .min(1)
  .max(120)
  .refine((n) => !/[/\\]/.test(n) && n !== '.' && n !== '..', 'A file name, not a path')
  // kept as typed on every system: Windows forbids these characters and names, drops a trailing dot or space, and
  // a name starting with a dot is hidden
  .refine(
    (n) =>
      !/[<>:"|?*\u0000-\u001f]/.test(n) &&
      !/[. ]$/.test(n) &&
      !n.startsWith('.') &&
      !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(n),
    'A name every system keeps as it is',
  )

/** Checks of an element's state, with no value: each one a Playwright assertion (`toBeEnabled`…). */
export const ELEMENT_STATES = [
  'expectAttached',
  'expectEnabled',
  'expectDisabled',
  'expectChecked',
  'expectEditable',
  'expectEmpty',
  'expectFocused',
  'expectInViewport',
] as const

/** A check of an element; `not` checks the opposite. */
const elementCheck = <A extends string, S extends z.ZodRawShape>(action: A, shape: S) =>
  z.strictObject({
    action: z.literal(action),
    target: TargetSchema,
    ...shape,
    not: z.literal(true).optional(),
  })

/** A look check's own fields: the reference's name, areas left out of the comparison, how strict it is. */
const look = {
  // Playwright shortens a longer name in its file names (its `trimLongString`, 60 with "-actual")
  name: z.string().min(1).max(56),
  mask: z.array(TargetSchema).optional(),
  tolerance: z.enum(['strict', 'loose']).optional(),
}

/**
 * The file name of a look's reference, as Playwright makes it from the name (ASCII punctuation and spaces become
 * `-`, accents stay): two looks of a plan must not share it.
 */
export const lookFile = (name: string): string =>
  `${name.replace(/[\x00-\x2C\x2E-\x2F\x3A-\x40\x5B-\x60\x7B-\x7F]+/g, '-')}.png`

/** One plan step, discriminated on `action`. */
export const StepSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('goto'), path }),
  z
    .strictObject({
      action: z.literal('click'),
      target: TargetSchema,
      double: z.literal(true).optional(),
      button: z.literal('right').optional(),
      /** The click opens a new tab: the next steps happen in it. */
      opensTab: z.literal(true).optional(),
      /** The click downloads a file, whose name contains `name` if given; the file is kept in the report. */
      download: z.strictObject({ name: z.string().min(1).optional() }).optional(),
    })
    .refine((s) => !(s.double && s.button), {
      message: 'A double click is a left click',
      path: ['button'],
    })
    .refine((s) => !(s.opensTab && s.download), {
      message: 'A click opens a tab or downloads a file: not both',
      path: ['download'],
    }),
  z.strictObject({ action: z.literal('hover'), target: TargetSchema }),
  z.strictObject({ action: z.literal('scrollTo'), target: TargetSchema }),
  z.strictObject({ action: z.literal('drag'), target: TargetSchema, to: TargetSchema }),
  z.strictObject({
    action: z.literal('upload'),
    target: TargetSchema,
    files: z.array(FileNameSchema).min(1),
  }),
  z.strictObject({
    action: z.literal('fill'),
    target: TargetSchema,
    value: z.string(),
    sequentially: z.literal(true).optional(),
  }),
  z
    .strictObject({
      action: z.literal('select'),
      target: TargetSchema,
      option: z.string().min(1).optional(),
      options: z.array(z.string().min(1)).min(2).optional(),
    })
    .refine((s) => (s.option === undefined) !== (s.options === undefined), {
      message: 'Give one option, or several',
      path: ['option'],
    }),
  z.strictObject({ action: z.literal('check'), target: TargetSchema, checked: z.boolean() }),
  z.strictObject({
    action: z.literal('press'),
    key: z.string().min(1),
    target: TargetSchema.optional(),
  }),
  z.strictObject({ action: z.literal('wait'), ms: z.number().int().min(1).max(30_000) }),
  z.strictObject({ action: z.literal('goBack') }),
  z.strictObject({ action: z.literal('firstTab') }),
  /** How to answer the next browser dialog (alert, confirm, prompt); unanswered, a dialog is dismissed. */
  z
    .strictObject({
      action: z.literal('dialog'),
      accept: z.boolean(),
      answer: z.string().optional(),
    })
    .refine((s) => s.accept || s.answer === undefined, {
      message: 'Only an accepted dialog takes an answer',
      path: ['answer'],
    }),
  z.strictObject({ action: z.literal('expectDialog'), text: z.string().min(1) }),
  z.strictObject({ action: z.literal('goForward') }),
  z.strictObject({ action: z.literal('reload') }),
  z.strictObject({ action: z.literal('focus'), target: TargetSchema }),
  z.strictObject({ action: z.literal('tap'), target: TargetSchema }),
  z.strictObject({
    action: z.literal('scroll'),
    direction: z.enum(['down', 'up']),
    screens: z.number().int().min(1).max(20),
  }),
  z.strictObject({
    action: z.literal('waitFor'),
    target: TargetSchema,
    state: z.enum(['visible', 'hidden']),
    seconds: z.number().int().min(1).max(120),
  }),
  z.strictObject({ action: z.literal('expectVisible'), target: TargetSchema }),
  z.strictObject({ action: z.literal('expectHidden'), target: TargetSchema }),
  ...ELEMENT_STATES.map((action) => elementCheck(action, {})),
  elementCheck('expectText', { text: z.string().min(1), exact: z.literal(true).optional() }),
  elementCheck('expectCount', { count: z.number().int().min(0) }),
  elementCheck('expectAttribute', { name: z.string().min(1), value: z.string() }),
  z.strictObject({ action: z.literal('expectUrl'), path, exact: z.literal(true).optional() }),
  z.strictObject({
    action: z.literal('expectTitle'),
    text: z.string().min(1),
    exact: z.literal(true).optional(),
  }),
  z
    .strictObject({
      action: z.literal('expectValue'),
      target: TargetSchema,
      value: z.string().optional(),
      values: z.array(z.string()).min(1).optional(),
    })
    .refine((s) => (s.value === undefined) !== (s.values === undefined), {
      message: 'Give one value, or several',
      path: ['value'],
    }),
  z
    .strictObject({
      action: z.literal('screenshot'),
      name: z.string().min(1).max(80),
      full: z.literal(true).optional(),
      target: TargetSchema.optional(),
    })
    .refine((s) => !(s.full && s.target), {
      message: 'The whole page, or one element: not both',
      path: ['full'],
    }),
  z.strictObject({
    action: z.literal('expectPageLook'),
    ...look,
    full: z.literal(true).optional(),
  }),
  z.strictObject({ action: z.literal('expectLook'), target: TargetSchema, ...look }),
])
/** A plan step. */
export type Step = z.infer<typeof StepSchema>

/** A test plan: a named, ordered list of steps. */
export const PlanSchema = z
  .strictObject({
    version: z.literal(1),
    name: z.string().min(1).max(120),
    steps: z.array(StepSchema).min(1),
  })
  .superRefine((plan, ctx) => {
    // each look keeps its own reference file
    const seen = new Set<string>()
    plan.steps.forEach((s, i) => {
      if (s.action !== 'expectLook' && s.action !== 'expectPageLook') return
      const file = lookFile(s.name).toLowerCase()
      if (seen.has(file))
        ctx.addIssue({
          code: 'custom',
          path: ['steps', i, 'name'],
          message: 'Another look of this plan has the same name',
        })
      seen.add(file)
    })
  })
/** A test plan. */
export type Plan = z.infer<typeof PlanSchema>

const unique = <T>(items: T[]): boolean => new Set(items).size === items.length

/** A project: the site under test and its browser x device matrix. */
export const ProjectSchema = z.strictObject({
  version: z.literal(1),
  name: z.string().min(1).max(120),
  baseUrl: z
    .string()
    .refine(
      (u) => URL.canParse(u) && /^https?:$/.test(new URL(u).protocol),
      'baseUrl must be an http(s) URL',
    )
    .refine(
      (u) => !URL.canParse(u) || (!new URL(u).username && !new URL(u).password),
      'baseUrl must not contain credentials: use basicAuth',
    ),
  browsers: z.array(BrowserNameSchema).min(1).refine(unique, 'Browsers must be unique'),
  devices: z.array(DeviceNameSchema).min(1).refine(unique, 'Devices must be unique'),
  basicAuth: z
    .strictObject({ username: z.string().min(1), passwordSecret: SecretNameSchema })
    .optional(),
  loginPlan: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Plan slug must match [a-z0-9-]+')
    .optional(),
  /** How a run goes: new tries after a failure, seconds a step waits, stop after so many failures. */
  run: z
    .strictObject({
      retries: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
      patience: z.number().int().min(1).max(60).optional(),
      maxFailures: z.number().int().min(1).optional(),
    })
    .optional(),
  /** Banners that may show anytime (cookies, newsletter): when `shows` appears, `close` is clicked, in every plan. */
  banners: z
    .array(z.strictObject({ shows: TargetSchema, close: TargetSchema }))
    .max(10)
    .optional(),
  /** An error in the page's JavaScript fails the step it happened in. */
  pageErrors: z.literal(true).optional(),
  /** The conditions every plan runs in: the browser's language, time zone, look, screen, Chrome or Edge. */
  conditions: z
    .strictObject({
      /** A language tag: `fr`, `fr-FR`. */
      locale: z
        .string()
        .regex(/^[a-z]{2,3}(-[A-Z]{2})?$/, 'A language such as fr or fr-FR')
        .optional(),
      timezone: z
        .string()
        .refine(
          (tz) => tz === 'UTC' || Intl.supportedValuesOf('timeZone').includes(tz),
          'A time zone such as Europe/Paris',
        )
        .optional(),
      colorScheme: z.enum(['light', 'dark']).optional(),
      reducedMotion: z.literal(true).optional(),
      /** The computer's screen (Desktop); phones and tablets keep theirs. */
      desktopSize: z
        .strictObject({
          width: z.number().int().min(320).max(3840),
          height: z.number().int().min(320).max(2400),
        })
        .optional(),
      /** Chromium plans in the Chrome or Edge installed on the computer. */
      chromium: z.enum(['chrome', 'msedge']).optional(),
      /** A site whose certificate the browser does not trust (test and staging servers). */
      badCertificates: z.literal(true).optional(),
    })
    .optional(),
})
/** A project. */
export type Project = z.infer<typeof ProjectSchema>

type ZodIssue = ZodError['issues'][number]

/** The issue itself, or for a failed union the best-matching branch's first issue (fewest issues), at any depth. */
function leaf(issue: ZodIssue, prefix: PropertyKey[]): { path: string; message: string } {
  const path = [...prefix, ...issue.path]
  if (issue.code === 'invalid_union') {
    const best = [...issue.errors].sort((a, b) => a.length - b.length)[0]?.[0]
    if (best) return leaf(best, path)
  }
  return { path: path.map(String).join('.'), message: issue.message }
}

/** A failed check as `{ path, message }` issues with dotted paths, pointing inside a failed target instead of at it. */
export function zodIssues(error: ZodError): { path: string; message: string }[] {
  return error.issues.map((i) => leaf(i, []))
}
