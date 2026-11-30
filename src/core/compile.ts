import type { Locale } from './phrases.js'
import { stepPhrase } from './phrases.js'
import type { Plan, Step, Target } from './schema.js'
import { secretRefName } from './refs.js'

const J = JSON.stringify

/** Compiles a target to a Playwright locator expression; every plan string goes through `JSON.stringify`. */
export function compileTarget(target: Target, parent = 'page'): string {
  const base = target.within ? compileTarget(target.within, parent) : parent
  const exact = target.exact === undefined ? '' : `exact: ${Boolean(target.exact)}`
  let call: string
  if (target.by === 'role') {
    const opts = [target.name === undefined ? '' : `name: ${J(target.name)}`, exact]
      .filter(Boolean)
      .join(', ')
    call = `getByRole(${J(target.role)}${opts ? `, { ${opts} }` : ''})`
  } else {
    const method = { label: 'getByLabel', text: 'getByText', placeholder: 'getByPlaceholder' }[
      target.by
    ]
    call = `${method}(${J(target.text)}${exact ? `, { ${exact} }` : ''})`
  }
  const filter = target.hasText === undefined ? '' : `.filter({ hasText: ${J(target.hasText)} })`
  const which = target.last ? '.last()' : target.nth === undefined ? '' : `.nth(${target.nth - 1})`
  return `${base}.${call}${filter}${which}`
}

/** A typed value as an expression: `{{NAME}}` reads `ALLGREEN_NAME` from the environment, anything else is a JSON literal. */
function value(v: string): string {
  const name = secretRefName(v)
  return name ? `process.env.ALLGREEN_${name} ?? ""` : J(v)
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
const regex = (s: string): string => `new RegExp(${J(escapeRegExp(s))})`

function compileStep(step: Step, i: number): string[] {
  switch (step.action) {
    case 'goto':
      return [`await page.goto(${J(step.path)})`]
    case 'click':
      return [
        `await ${compileTarget(step.target)}.${step.double ? 'dblclick()' : step.button ? `click({ button: ${J(step.button)} })` : 'click()'}`,
      ]
    case 'hover':
      return [`await ${compileTarget(step.target)}.hover()`]
    case 'scrollTo':
      return [`await ${compileTarget(step.target)}.scrollIntoViewIfNeeded()`]
    case 'drag':
      return [`await ${compileTarget(step.target)}.dragTo(${compileTarget(step.to)})`]
    case 'fill':
      // key by key replaces the text like fill does: emptied first
      return step.sequentially
        ? [
            `await ${compileTarget(step.target)}.fill("")`,
            `await ${compileTarget(step.target)}.pressSequentially(${value(step.value)})`,
          ]
        : [`await ${compileTarget(step.target)}.fill(${value(step.value)})`]
    case 'select':
      return [
        `await ${compileTarget(step.target)}.selectOption(${step.options ? `[${step.options.map(value).join(', ')}]` : value(step.option ?? '')})`,
      ]
    case 'check':
      return [`await ${compileTarget(step.target)}.setChecked(${step.checked ? 'true' : 'false'})`]
    case 'press':
      return [
        step.target
          ? `await ${compileTarget(step.target)}.press(${J(step.key)})`
          : `await page.keyboard.press(${J(step.key)})`,
      ]
    case 'wait':
      return [`await page.waitForTimeout(${Number(step.ms)})`]
    case 'expectVisible':
      return [`await expect(${compileTarget(step.target)}).toBeVisible()`]
    case 'expectHidden':
      return [`await expect(${compileTarget(step.target)}).toBeHidden()`]
    case 'expectUrl':
      return [`await expect(page).toHaveURL(${regex(step.path)})`]
    case 'expectTitle':
      return [`await expect(page).toHaveTitle(${regex(step.text)})`]
    case 'expectValue': {
      const name = secretRefName(step.value)
      // A failed toHaveValue prints expected/received; poll with a fixed message keeps secrets out of reports.
      if (name)
        return [
          `await expect.poll(async () => (await ${compileTarget(step.target)}.inputValue()) === (${value(step.value)}), { message: ${J(`value matches secret ${name}`)} }).toBe(true)`,
        ]
      return [`await expect(${compileTarget(step.target)}).toHaveValue(${J(step.value)})`]
    }
    case 'screenshot':
      // Named by step index only: Playwright names its attachment copy after it, so free text never reaches a file name.
      return [
        `const path = test.info().outputPath(${J(`capture-${i}.png`)})`,
        'await page.screenshot({ path })',
        `await test.info().attach(${J(`allgreen-capture:${i}`)}, { path, contentType: "image/png" })`,
        "await rm(path) // the report keeps Playwright's copy",
      ]
  }
}

/**
 * Compiles a plan to the source of a `.spec.ts` file. The login plan's spec also saves its session
 * to `metadata.storageStatePath` (set on the setup projects); other specs stay plain Playwright.
 */
export function compilePlan(input: {
  isLoginPlan: boolean
  plan: Plan
  locale: Locale
  importFrom: string
}): string {
  const { plan, locale, importFrom } = input
  const lines = [
    `import { test, expect } from ${J(importFrom)}`,
    ...(plan.steps.some((s) => s.action === 'screenshot')
      ? ['import { rm } from "node:fs/promises"']
      : []),
    '',
    `test(${J(plan.name)}, async ({ page }${input.isLoginPlan ? ', testInfo' : ''}) => {`,
  ]
  plan.steps.forEach((step, i) => {
    lines.push(`  await test.step(${J(`[${i}] ${stepPhrase(step, locale)}`)}, async () => {`)
    for (const l of compileStep(step, i)) lines.push(`    ${l}`)
    lines.push('  }, { box: true })')
  })
  if (input.isLoginPlan)
    lines.push(
      '  const storageStatePath = testInfo.project.metadata.storageStatePath',
      '  if (storageStatePath) await page.context().storageState({ path: storageStatePath })',
    )
  lines.push('})', '')
  return lines.join('\n')
}
