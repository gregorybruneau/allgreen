import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Locator, Page } from '@playwright/test'
import { checkA11y, expect, test } from './fixtures.js'

const NB = ' '
const planFile = (dir: string, slug: string) => join(dir, 'allgreen', 'plans', `${slug}.json`)
const readPlan = async (dir: string, slug: string) =>
  JSON.parse(await readFile(planFile(dir, slug), 'utf8'))
const step = (page: Page, n: number) => page.getByRole('group', { name: `Step ${n}`, exact: true })
const toast = (page: Page) => page.getByRole('region', { name: /Notifications/ })

/** Opens the drop-down list labelled `label` (the outermost one in `scope`) and picks `option`. */
async function choose(scope: Locator, label: string, option: string) {
  await scope.getByRole('combobox', { name: label, exact: true }).first().click()
  await scope.page().getByRole('option', { name: option, exact: true }).click()
}

/** Adds a step through the "Add a step" window, choosing the action whose label starts with `label`. */
async function addStep(page: Page, label: string, button = 'Add a step') {
  await page.getByRole('button', { name: button }).click()
  await page
    .getByRole('dialog')
    .getByRole('option', { name: new RegExp(`^${label}`) })
    .click()
}

/** Shows step `n` with its fields (the others read as phrases). */
const edit = (page: Page, n: number) => page.getByRole('button', { name: `Edit step ${n}` }).click()

/** Opens a plan from the list. */
async function open(page: Page, url: string, name: string) {
  await page.goto(url)
  await page.getByRole('link', { name, exact: true }).click()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
}

test('sync leftovers in plans/ do not break the plans page', async ({ page, app }) => {
  await writeFile(planFile(app.dir, 'checkout 2'), await readFile(planFile(app.dir, 'checkout')))
  await writeFile(join(app.dir, 'allgreen', 'plans', '.login.json.icloud'), 'x')
  await page.goto(app.url)
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Place an order', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Project settings', exact: true }).first().click()
  await page.getByRole('combobox', { name: 'Sign-in plan' }).first().click()
  await expect(page.getByRole('option', { name: 'checkout 2' })).toHaveCount(0)
  await expect(page.getByRole('option', { name: 'Place an order' })).toBeVisible()
})

test('a plan written without code is saved, reloaded and read back in every language', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
  await page.getByLabel('New plan name').fill('Checkout')
  await page.getByRole('button', { name: 'Create plan' }).click()
  await expect(page.getByRole('heading', { name: 'Checkout', level: 1 })).toBeVisible()
  // the demo already has a checkout plan: the new file gets the next free name
  const slug = new URL(page.url()).pathname.split('/').pop() ?? ''
  expect(slug).toBe('checkout-2')
  await expect(step(page, 1)).toContainText('Go to /')

  await addStep(page, 'Click')
  // the new step's first field takes the keyboard
  await expect(step(page, 2).getByLabel('Name shown')).toBeFocused()
  await choose(step(page, 2), 'Kind of element', 'Link')
  await step(page, 2).getByLabel('Name shown').fill('Shop')

  await addStep(page, 'Click')
  const third = step(page, 3)
  await third.getByLabel('Name shown').fill('Add to cart')
  await third.getByLabel('Which one').fill('2')
  await third.getByRole('button', { name: 'Only look inside an area' }).click()
  await third.getByRole('group', { name: 'Area' }).getByLabel('Name shown').fill('Product B')

  await addStep(page, 'Check an element') // what is checked starts at "is shown"
  await choose(step(page, 4), 'Recognize it by', 'Its visible text')
  await step(page, 4).getByLabel('Text to look for').fill('1 item')

  const english = [
    'Go to /',
    'Click the "Shop" link',
    'Click the 2nd "Add to cart" button in the "Product B" region',
    'Verify that "1 item" is visible',
  ]
  for (const [i, phrase] of english.entries()) await expect(step(page, i + 1)).toContainText(phrase)

  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Plan saved')).toBeVisible()
  expect(await readPlan(app.dir, slug)).toEqual({
    version: 1,
    name: 'Checkout',
    steps: [
      { action: 'goto', path: '/' },
      { action: 'click', target: { by: 'role', role: 'link', name: 'Shop' } },
      {
        action: 'click',
        target: {
          by: 'role',
          role: 'button',
          name: 'Add to cart',
          nth: 2,
          within: { by: 'role', role: 'region', name: 'Product B' },
        },
      },
      { action: 'expectVisible', target: { by: 'text', text: '1 item' } },
    ],
  })

  await page.reload()
  for (const [i, phrase] of english.entries()) await expect(step(page, i + 1)).toContainText(phrase)
  await page.getByRole('combobox', { name: 'Language' }).click()
  await page.getByRole('option', { name: 'Français' }).click()
  const french = [
    'Aller à /',
    `Cliquer sur le lien «${NB}Shop${NB}»`,
    `Cliquer sur le 2e bouton «${NB}Add to cart${NB}» dans la région «${NB}Product B${NB}»`,
    `Vérifier que «${NB}1 item${NB}» est visible`,
  ]
  for (const [i, phrase] of french.entries())
    await expect(page.getByRole('group', { name: `Étape ${i + 1}`, exact: true })).toContainText(
      phrase,
    )
  // and the three other languages, each with its own grammar
  const others = [
    ['Deutsch', 'Schritt', 'Auf den Link „Shop“ klicken'],
    ['Español', 'Paso', 'Hacer clic en el enlace «Shop»'],
    ['Italiano', 'Passaggio', 'Fare clic sul link «Shop»'],
  ] as const
  for (const [language, stepWord, phrase] of others) {
    await page.getByRole('combobox', { name: /^(Langue|Sprache|Idioma|Lingua)$/ }).click()
    await page.getByRole('option', { name: language }).click()
    await expect(page.getByRole('group', { name: `${stepWord} 2`, exact: true })).toContainText(
      phrase,
    )
    await checkA11y(page)
  }
})

test('a screenshot step is named, saved and read back', async ({ page, app }) => {
  await open(page, app.url, 'Add a product to the cart')
  await page.getByRole('combobox', { name: 'Language' }).click()
  await page.getByRole('option', { name: 'Français' }).click()
  await addStep(page, 'Prendre une capture d’écran', 'Ajouter une étape')
  const fifth = page.getByRole('group', { name: 'Étape 5', exact: true })
  await expect(fifth).toContainText('Pour la retrouver dans le rapport, par exemple Panier rempli')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(fifth.getByLabel('Nom de la capture')).toBeFocused()
  await expect(fifth.getByText('Saisissez un nom de 1 à 80 caractères.')).toBeVisible()
  await fifth.getByLabel('Nom de la capture').fill('Panier')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(toast(page).getByText('Plan enregistré')).toBeVisible()
  expect((await readPlan(app.dir, 'add-to-cart')).steps[4]).toEqual({
    action: 'screenshot',
    name: 'Panier',
  })
  await page.reload()
  await expect(page.getByRole('group', { name: 'Étape 5', exact: true })).toContainText(
    `Prendre une capture «${NB}Panier${NB}»`,
  )
  expect(await page.locator('main').innerText()).not.toMatch(/screenshot/i)
})

test('broken plan is listed with its error', async ({ page, app }) => {
  await writeFile(planFile(app.dir, 'broken'), '{ "version": 1, "name": "Broken", "steps": [] }')
  await page.goto(app.url)
  const item = page.getByRole('listitem').filter({ hasText: 'broken' })
  await expect(item.getByText('To fix')).toBeVisible()
  await expect(item.getByText('Add at least one step.')).toBeVisible()
  await expect(page.getByRole('listitem').filter({ hasText: 'Sign in' })).toContainText('Sign-in')
  await checkA11y(page)
  await page.getByRole('link', { name: 'Place an order', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Place an order', level: 1 })).toBeVisible()
})

test('stale save asks to reload', async ({ page, app }) => {
  await open(page, app.url, 'Place an order')
  await page.getByLabel('Plan name').fill('Mine')
  const plan = await readPlan(app.dir, 'checkout')
  await writeFile(planFile(app.dir, 'checkout'), JSON.stringify({ ...plan, name: 'From disk' }))
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Changed elsewhere' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reload' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Plan name')).toHaveValue('From disk')
  await expect(page.getByLabel('Plan name')).toBeFocused()
})

test('a value turned into a secret is saved as a reference and masked', async ({ page, app }) => {
  await open(page, app.url, 'Place an order')
  await edit(page, 2)
  const fill = step(page, 2)
  await fill.getByRole('switch', { name: 'Use a secret' }).click()
  await fill.getByRole('button', { name: 'Secret', exact: true }).click()
  await page.getByRole('option', { name: 'PASSWORD', exact: true }).click()
  await expect(fill).toContainText('Fill "Email" with ••••')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(toast(page).getByText('Plan saved')).toBeVisible()
  expect((await readPlan(app.dir, 'checkout')).steps[1].value).toBe('{{PASSWORD}}')
})

test('the editor speaks plain words, works from the keyboard and is accessible', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Add a product to the cart')
  // move by keyboard: the moved step keeps the focus
  await page.getByRole('button', { name: 'Move step 3 up' }).focus()
  await page.keyboard.press('Enter')
  await expect(step(page, 2)).toContainText('Click the "Add to cart" button in the "Product B"')
  await expect(page.getByRole('button', { name: 'Move step 2 up' })).toBeFocused()

  // steps read as phrases; one at a time shows its fields
  await expect(step(page, 1).getByLabel('Page address')).toHaveCount(0)
  await edit(page, 1)
  await expect(step(page, 1).getByRole('combobox', { name: 'What to do' })).toBeFocused()
  await edit(page, 2)
  await expect(step(page, 1).getByLabel('Page address')).toHaveCount(0)
  await page.getByRole('button', { name: 'Close step 2' }).click()

  // a wrong value is caught before saving, opens its step and takes the keyboard to its field
  await edit(page, 1)
  await step(page, 1).getByLabel('Page address').fill('checkout')
  await page.getByRole('button', { name: 'Close step 1' }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(step(page, 1).getByLabel('Page address')).toBeFocused()
  await expect(step(page, 1).getByText('Start with /')).toBeVisible()
  await step(page, 1).getByRole('combobox', { name: 'What to do' }).click() // menus load their icons offline
  await expect(page.getByRole('option', { name: 'Check the page' })).toBeVisible()
  await page.keyboard.press('Escape')
  await edit(page, 2)
  await step(page, 2).getByRole('combobox', { name: 'Kind of element' }).first().click()
  await expect(page.getByRole('option', { name: 'Text box' })).toBeVisible()
  await page.keyboard.press('Escape')
  await checkA11y(page)
  expect(await page.locator('main').innerText()).not.toMatch(
    /s[ée]lecteur|selector|locator|localisateur|\bCSS\b|\bJSON\b/i,
  )

  await page.getByRole('button', { name: 'Delete step 4' }).click()
  await expect(page.getByRole('button', { name: 'Add a step' })).toBeFocused()

  // leaving with unsaved changes asks first, in the page
  await page.getByRole('link', { name: 'Project settings' }).click()
  const dialog = page.getByRole('dialog', { name: 'Leave without saving?' })
  await expect(dialog).toBeVisible()
  await checkA11y(page)
  await dialog.getByRole('button', { name: 'Stay' }).click()
  await expect(page.getByRole('heading', { name: 'Add a product to the cart' })).toBeVisible()
  await page.getByRole('link', { name: 'Project settings' }).click()
  await dialog.getByRole('button', { name: 'Leave' }).click()
  await expect(page.getByRole('heading', { name: 'Project settings', level: 1 })).toBeVisible()
})

test('a plan is deleted after confirming; the sign-in plan cannot be', async ({ page, app }) => {
  await page.goto(app.url)
  await expect(page.getByRole('button', { name: 'Delete Sign in' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Delete Place an order' }).click()
  const dialog = page.getByRole('dialog', { name: 'Delete this plan?' })
  await expect(dialog).toContainText('“Place an order” will be removed')
  await checkA11y(page)
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Place an order' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeFocused()
  await expect(readFile(planFile(app.dir, 'checkout'))).rejects.toThrow()
})

test('a secret switched on without a name is not saved as an empty value', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Place an order')
  const before = await readFile(planFile(app.dir, 'checkout'), 'utf8')
  await edit(page, 2)
  await step(page, 2).getByRole('switch', { name: 'Use a secret' }).click()
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(step(page, 2).getByRole('button', { name: 'Secret', exact: true })).toBeFocused()
  await expect(step(page, 2).getByText('Choose a secret')).toBeVisible()
  expect(await readFile(planFile(app.dir, 'checkout'), 'utf8')).toBe(before)
})

test('edits typed while a save is on its way stay unsaved', async ({ page, app }) => {
  await open(page, app.url, 'Place an order')
  let release = () => {}
  await page.route('**/api/plans/checkout', async (route) => {
    if (route.request().method() === 'PUT') await new Promise<void>((r) => (release = r))
    await route.continue()
  })
  await page.getByLabel('Plan name').fill('First')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByLabel('Plan name').fill('Second')
  release()
  await expect(toast(page).getByText('Plan saved')).toBeVisible()
  expect((await readPlan(app.dir, 'checkout')).name).toBe('First')
  await page.getByRole('link', { name: 'Project settings' }).click()
  await expect(page.getByRole('dialog', { name: 'Leave without saving?' })).toBeVisible()
})

test('closing or reloading with unsaved changes asks the browser to confirm', async ({
  page,
  app,
}) => {
  const asked: string[] = []
  page.on('dialog', (d) => (asked.push(d.type()), d.accept()))
  await open(page, app.url, 'Place an order')
  await page.reload() // nothing changed: no question
  await expect(page.getByLabel('Plan name')).toHaveValue('Place an order')
  expect(asked).toEqual([])
  await page.getByLabel('Plan name').fill('Changed')
  await page.reload()
  await expect(page.getByLabel('Plan name')).toHaveValue('Place an order')
  expect(asked).toEqual(['beforeunload'])
})

test('saving with two steps to fix opens the first, marks the other, and keeps one step open', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Place an order')
  await edit(page, 1)
  await step(page, 1).getByLabel('Page address').fill('')
  await edit(page, 2)
  await step(page, 2).getByRole('textbox', { name: 'Text to look for' }).fill('')
  await page.getByRole('button', { name: 'Save' }).click()
  // the first one open, its field ready to fix; the second closed, marked
  await expect(step(page, 1).getByLabel('Page address')).toBeFocused()
  await expect(step(page, 2).getByRole('textbox', { name: 'Text to look for' })).toHaveCount(0)
  await expect(step(page, 2).getByText('To fix')).toBeVisible()
  // one step open at a time, the marks stay
  await edit(page, 2)
  await expect(step(page, 2).getByRole('textbox', { name: 'Text to look for' })).toBeVisible()
  await expect(step(page, 1).getByLabel('Page address')).toHaveCount(0)
  await expect(step(page, 1).getByText('To fix')).toBeVisible()
})

test('the editor opens without secret names and says why', async ({ page, app }) => {
  await page.route('**/api/secrets', (route) => route.abort())
  await open(page, app.url, 'Place an order')
  await edit(page, 2)
  await step(page, 2).getByRole('switch', { name: 'Use a secret' }).click()
  await expect(step(page, 2).getByText('Allgreen is not answering')).toBeVisible()
  // whether a secret has a value is unknown: never offer to overwrite it
  await step(page, 2).getByRole('button', { name: 'Secret', exact: true }).click()
  await page.getByRole('combobox').last().fill('PASSWORD')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(step(page, 2).getByLabel(/^Value of/)).toHaveCount(0)
})

test('a problem on a field the form does not show is listed and announced', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Place an order')
  await page.route('**/api/plans/checkout', (route) =>
    route.request().method() === 'PUT'
      ? route.fulfill({
          status: 422,
          json: {
            error: 'invalid',
            message: 'x',
            issues: [{ path: 'steps.0.extra', message: 'x' }],
          },
        })
      : route.continue(),
  )
  await page.getByRole('button', { name: 'Save' }).click()
  const alert = page.getByRole('alert').filter({ hasText: 'Step 1: This setting is not valid.' })
  await expect(alert).toBeFocused()
  await expect(alert).not.toContainText('steps')
})

test('the "Add a step" window explains each action, searches them, and adds nothing when closed', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Add a product to the cart')
  await page.getByRole('button', { name: 'Add a step' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add a step' })
  // grouped by intent, each with a sentence
  for (const group of ['Go somewhere', 'Act on the page', 'Check', 'Keep a record'])
    await expect(dialog.getByText(group, { exact: true })).toBeVisible()
  await expect(dialog.getByRole('option')).toHaveCount(24)
  await expect(dialog.getByRole('option', { name: /^Wait a moment/ })).toContainText(
    'only as a last resort',
  )
  await checkA11y(page)
  // the search reads descriptions and synonyms too
  await dialog.getByPlaceholder(/^Search an action/).fill('url')
  await expect(dialog.getByRole('option').first()).toContainText('Check the page')
  // closed without a choice: no step added, the keyboard back on the button
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('group', { name: /^Step \d+$/ })).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Add a step' })).toBeFocused()
  // chosen with the keyboard
  await page.getByRole('button', { name: 'Add a step' }).click()
  await dialog.getByPlaceholder(/^Search an action/).fill('title')
  await expect(dialog.getByRole('option').first()).toContainText('Check the page')
  await page.keyboard.press('Enter')
  await expect(step(page, 5).getByLabel('Page address')).toBeFocused()
  // an empty title says what is missing
  await choose(step(page, 5), 'What is checked', 'its title')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(step(page, 5).getByText('Type the title expected, or part of it.')).toBeVisible()
})

test('a new plan is named above the list', async ({ page, app }) => {
  await page.goto(app.url)
  const name = await page.getByLabel('New plan name').boundingBox()
  const list = await page.locator('[data-plan]').first().boundingBox()
  expect(name!.y).toBeLessThan(list!.y)
})

test('a link to a step opens the plan with that step ready to edit', async ({ page, app }) => {
  await page.goto(app.url) // takes the token in
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
  await page.goto(new URL('/plans/add-to-cart?step=3', page.url()).href)
  await expect(step(page, 3).getByRole('combobox', { name: 'What to do' })).toBeVisible()
  await expect(step(page, 3).getByRole('button', { name: 'Close step 3' })).toBeFocused()
  await expect(step(page, 2).getByRole('combobox', { name: 'What to do' })).toHaveCount(0)
})

test('Enter picks the first action found, even with the mouse resting on the list', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Add a product to the cart')
  await page.getByRole('button', { name: 'Add a step' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add a step' })
  // the pointer stays over an action that the search then hides
  await dialog.getByRole('option', { name: /^Click/ }).hover()
  await dialog.getByPlaceholder(/^Search an action/).fill('title')
  await expect(dialog.getByRole('option').first()).toContainText('Check the page')
  await page.keyboard.press('Enter')
  await expect(step(page, 5).getByLabel('Page address')).toBeFocused()
})

test('a link to a step that moved since the run opens the step it named', async ({ page, app }) => {
  await page.goto(app.url)
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
  // the run failed at step 3, "Click the "Shop" link", which is step 2 now (a step was removed before it since)
  const phrase = encodeURIComponent('Cliquer sur le lien «\u00a0Shop\u00a0»')
  await page.goto(new URL(`/plans/add-to-cart?step=3&phrase=${phrase}`, page.url()).href)
  await expect(step(page, 2).getByRole('button', { name: 'Close step 2' })).toBeFocused()
  await expect(step(page, 3).getByRole('combobox', { name: 'What to do' })).toHaveCount(0)
})

test('a link to a step the plan no longer has says so', async ({ page, app }) => {
  await page.goto(app.url)
  await expect(page.getByRole('heading', { name: 'Plans', level: 1 })).toBeVisible()
  const phrase = encodeURIComponent('Click the "Gone" button')
  await page.goto(new URL(`/plans/add-to-cart?step=3&phrase=${phrase}`, page.url()).href)
  await expect(page.getByRole('status')).toContainText(
    'This plan changed since the run: the step “Click the "Gone" button” is no longer in it.',
  )
  await expect(page.getByRole('combobox', { name: 'What to do' })).toHaveCount(0)
})

test('each plan says how its last run went, and runs on its own', async ({ page, app }) => {
  await page.route('**/api/runs', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({
          json: [
            {
              id: '2026-11-30T10-00-00-000Z',
              startedAt: '2026-11-30T10:00:00.000Z',
              status: 'done',
              ok: false,
              plans: { 'add-to-cart': false },
            },
            {
              id: '2026-11-29T10-00-00-000Z',
              startedAt: '2026-11-29T10:00:00.000Z',
              status: 'done',
              ok: true,
              plans: { 'add-to-cart': true, checkout: true },
            },
          ],
        })
      : route.continue(),
  )
  await page.goto(app.url)
  const row = (name: string) => page.locator('[data-plan]').filter({ hasText: name })
  // the most recent run that included the plan
  await expect(
    row('Add a product to the cart').getByRole('link', { name: /^Failed/ }),
  ).toHaveAttribute('href', '/runs/2026-11-30T10-00-00-000Z')
  await expect(row('Place an order').getByRole('link', { name: /^Passed/ })).toBeVisible()
  await expect(row('Sign in')).toContainText('Never run')
  await checkA11y(page)
  const sent: unknown[] = []
  await page.route('**/api/runs', (route) =>
    route.request().method() === 'POST'
      ? (sent.push(route.request().postDataJSON()), route.fulfill({ status: 500, json: {} }))
      : route.fallback(),
  )
  await row('Place an order').getByRole('button', { name: 'Run Place an order' }).click()
  await expect.poll(() => sent).toEqual([{ plans: ['checkout'], locale: 'en' }])
  // a pencil says a plan can be changed, and opens it
  await row('Place an order').getByRole('link', { name: 'Edit Place an order' }).click()
  await expect(page.getByRole('textbox', { name: 'Plan name' })).toHaveValue('Place an order')
})

test('a secret is added right on the Secrets page, named the way the editor names them', async ({
  page,
  app,
}) => {
  await page.goto(app.url)
  await page.getByRole('link', { name: 'Secrets', exact: true }).click()
  const form = page.getByRole('form', { name: 'Add a secret' })
  await form.getByLabel('Name').fill('1 bad')
  await form.getByLabel('Value').fill('x')
  await form.getByRole('button', { name: 'Add' }).click()
  await expect(form.getByText('Use capital letters')).toBeVisible()
  await form.getByLabel('Name').fill('api token')
  await form.getByRole('button', { name: 'Add' }).click()
  const added = page.getByRole('main').getByRole('listitem').filter({ hasText: 'API_TOKEN' })
  await expect(added).toContainText('Value saved')
  await expect(form.getByLabel('Name')).toHaveValue('')
  // an existing secret is not overwritten from here
  await form.getByLabel('Name').fill('API_TOKEN')
  await form.getByLabel('Value').fill('other')
  await form.getByRole('button', { name: 'Add' }).click()
  await expect(form.getByText('This secret already exists')).toBeVisible()
  await checkA11y(page)
})

test('a secret chosen without a value gets one right in the step', async ({ page, app }) => {
  await open(page, app.url, 'Place an order')
  await edit(page, 2)
  const fill = step(page, 2)
  await fill.getByRole('switch', { name: 'Use a secret' }).click()
  await fill.getByRole('button', { name: 'Secret', exact: true }).click()
  await page.getByRole('combobox').last().fill('shop pass')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  const value = fill.getByLabel('Value of SHOP_PASS')
  await value.fill('s3cret')
  await value.press('Enter') // saves the value, not the plan
  await expect(fill.getByText('Value saved')).toBeVisible()
  await expect(value).toHaveCount(0)
  await page.getByRole('link', { name: 'Secrets', exact: true }).click()
  await page
    .getByRole('dialog', { name: 'Leave without saving?' })
    .getByRole('button', { name: 'Leave' })
    .click()
  await expect(
    page.getByRole('main').getByRole('listitem').filter({ hasText: 'SHOP_PASS' }),
  ).toContainText('Value saved')
})

test.describe('phase 1 in the editor', () => {
  test('checks come in three, and a search finds the right one', async ({ page, app }) => {
    await open(page, app.url, 'Add a product to the cart')
    await page.getByRole('button', { name: 'Add a step' }).click()
    const dialog = page.getByRole('dialog', { name: 'Add a step' })
    for (const name of ['Check an element', 'Check the page', 'Check a field'])
      await expect(dialog.getByRole('option', { name: new RegExp(`^${name}`) })).toBeVisible()
    await expect(dialog.getByRole('option', { name: /^Check that/ })).toHaveCount(0)
    await dialog.getByPlaceholder(/^Search an action/).fill('disabled')
    await expect(dialog.getByRole('option').first()).toContainText('Check an element')
    await checkA11y(page)
  })

  test('an element check: what is checked, its opposite, the element kept', async ({
    page,
    app,
  }) => {
    await open(page, app.url, 'Add a product to the cart')
    await addStep(page, 'Check an element')
    const s = step(page, 5)
    await s.getByRole('textbox', { name: 'Name shown' }).fill('Order')
    await choose(s, 'What is checked', 'is enabled')
    await s.getByRole('switch', { name: /^The opposite/ }).click()
    await expect(s).toContainText('Verify that the "Order" button is not enabled')
    await choose(s, 'What is checked', 'contains a text')
    await s.getByRole('textbox', { name: 'Text expected' }).fill('Hi')
    await expect(s).toContainText('Verify that the "Order" button does not contain the text "Hi"')
    await choose(s, 'What is checked', 'is shown')
    await expect(s.getByRole('switch', { name: /^The opposite/ })).toHaveCount(0)
    await checkA11y(page)
  })

  test('an attribute check takes the value it expects', async ({ page, app }) => {
    await open(page, app.url, 'Add a product to the cart')
    await addStep(page, 'Check an element')
    const s = step(page, 5)
    await choose(s, 'What is checked', 'has an attribute')
    await s.getByRole('textbox', { name: 'Name shown' }).fill('Help')
    await s.getByRole('textbox', { name: 'Its value' }).fill('/docs')
    await expect(s).toContainText(
      'Verify that the "Help" button has the attribute "href" set to "/docs"',
    )
  })

  test('a look check: its name, areas to ignore and how strict it is', async ({ page, app }) => {
    await open(page, app.url, 'Add a product to the cart')
    await addStep(page, 'Check the page')
    const s = step(page, 5)
    await choose(s, 'What is checked', 'looks the same')
    await s.getByRole('textbox', { name: 'Name of the reference' }).fill('Cart')
    await s.getByRole('checkbox', { name: 'The whole page' }).check()
    await s.getByRole('button', { name: 'Add an area to ignore' }).click()
    await s
      .getByRole('group', { name: 'Area to ignore 1' })
      .getByRole('textbox', { name: 'Text to look for' })
      .fill('Ad')
    await choose(s, 'How strict', 'Loose')
    await expect(s).toContainText(
      'Verify that the whole page looks the same as "Cart" (ignoring 1 area)',
    )
    await checkA11y(page)
  })

  test('a click can be double or right, and an element dragged onto another', async ({
    page,
    app,
  }) => {
    await open(page, app.url, 'Add a product to the cart')
    await edit(page, 2)
    await choose(step(page, 2), 'Kind of click', 'Double click')
    await expect(step(page, 2)).toContainText('Double-click the "Shop" link')
    await addStep(page, 'Drag and drop')
    const s = step(page, 5)
    await expect(s.getByRole('group', { name: 'The element to drag' })).toBeVisible()
    await s
      .getByRole('group', { name: 'Drop it on' })
      .getByRole('textbox', { name: 'Text to look for' })
      .fill('Bin')
    await expect(s).toContainText('onto "Bin"')
    await checkA11y(page)
  })

  test('a file to upload is chosen once and kept in the project', async ({ page, app }) => {
    await open(page, app.url, 'Add a product to the cart')
    await addStep(page, 'Upload a file')
    const s = step(page, 5)
    await s.getByRole('textbox', { name: 'Text to look for' }).fill('CV')
    await s
      .getByLabel('Choose a file…')
      .setInputFiles({ name: 'cv.txt', mimeType: 'text/plain', buffer: Buffer.from('me') })
    await expect(s).toContainText('Upload "cv.txt" in "CV"')
    expect(await readFile(join(app.dir, 'allgreen', 'files', 'cv.txt'), 'utf8')).toBe('me')
    await checkA11y(page)
  })

  test('the last one, the one that contains a text', async ({ page, app }) => {
    await open(page, app.url, 'Add a product to the cart')
    await edit(page, 3)
    const s = step(page, 3)
    await s.getByRole('checkbox', { name: 'The last one' }).first().check()
    await s.getByRole('textbox', { name: 'That contains the text' }).first().fill('B')
    await expect(s).toContainText('the last "Add to cart" button that contains "B"')
  })
})

test('an element is chosen by clicking it in the page', async ({ page, app }) => {
  const asked: unknown[] = []
  await page.route('**/api/pick', (route) => {
    asked.push(route.request().postDataJSON())
    return route.fulfill({ json: { target: { by: 'role', role: 'button', name: 'Order' } } })
  })
  await open(page, app.url, 'Add a product to the cart')
  await edit(page, 3)
  await step(page, 3).getByRole('button', { name: 'Choose in the page' }).first().click()
  await expect(step(page, 3)).toContainText('Click the "Order" button')
  // the page of the step: the last "Go to" before it
  expect(asked).toEqual([{ path: '/' }])
  await checkA11y(page)
})

test('the page scrolls by screens, a step waits until an element shows, an image is named by its description', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Add a product to the cart')
  await addStep(page, 'Scroll the page')
  const s = step(page, 5)
  await choose(s, 'Direction', 'Up')
  await s.getByRole('spinbutton', { name: 'Screens' }).fill('3')
  await expect(s).toContainText('Scroll the page up 3 screens')
  await addStep(page, 'Wait until')
  const w = step(page, 6)
  await choose(w, 'Wait until the element', 'disappears')
  await choose(w, 'Recognize it by', 'Its image description (alternative text)')
  await w.getByRole('textbox', { name: 'Text to look for' }).fill('Spinner')
  await w.getByRole('spinbutton', { name: 'At most (seconds)' }).fill('20')
  await expect(w).toContainText('Wait until the image "Spinner" disappears (up to 20 s)')
  await checkA11y(page)
})

test('a click downloads a file or opens a tab, a dialog is answered, an element is found in a frame', async ({
  page,
  app,
}) => {
  await open(page, app.url, 'Add a product to the cart')
  await edit(page, 2)
  const s = step(page, 2)
  await choose(s, 'What the click does', 'Downloads a file')
  await s.getByRole('textbox', { name: 'Its name contains (optional)' }).fill('.pdf')
  await expect(s).toContainText('and download a file whose name contains ".pdf"')
  await choose(s, 'Where is it?', 'In an embedded frame, by its title')
  await s.getByRole('textbox', { name: 'Title of the frame' }).fill('Payment')
  await expect(s).toContainText('in the embedded frame "Payment"')
  await addStep(page, 'Answer the next dialog')
  const d = step(page, 5)
  await d.getByRole('textbox', { name: 'Text to type (optional)' }).fill('Ada')
  await expect(d).toContainText('At the next dialog, accept, answering "Ada"')
  await choose(d, 'Answer', 'Dismiss (Cancel)')
  await expect(d).toContainText('At the next dialog, dismiss')
  await expect(d).not.toContainText('answering')
  await expect(d.getByRole('textbox', { name: 'Text to type (optional)' })).toBeHidden()
  // accepted again: the answer given before a dismiss is gone
  await choose(d, 'Answer', 'Accept (OK)')
  await expect(d.getByRole('textbox', { name: 'Text to type (optional)' })).toHaveValue('')
  await checkA11y(page)
})

test('the plans export as a standard Playwright project, into an empty folder only', async ({
  page,
  app,
}) => {
  const out = join(app.dir, 'exported')
  await page.goto(app.url)
  await page.getByRole('button', { name: 'Export to Playwright' }).click()
  const dialog = page.getByRole('dialog', { name: 'Export to Playwright' })
  await expect(dialog).toContainText('npx playwright test')
  await checkA11y(page)
  // a folder that already holds something is refused, nothing written in it
  await mkdir(join(app.dir, 'full'))
  await writeFile(join(app.dir, 'full', 'mine.txt'), 'x')
  await dialog.getByRole('textbox', { name: 'Folder' }).fill(join(app.dir, 'full'))
  await dialog.getByRole('button', { name: 'Export', exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText('not empty')
  await dialog.getByRole('textbox', { name: 'Folder' }).fill(out)
  await dialog.getByRole('button', { name: 'Export', exact: true }).click()
  await expect(dialog.getByRole('status')).toContainText(`3 plans exported to ${out}`)
  expect(await readFile(join(out, 'playwright.config.ts'), 'utf8')).toContain('defineConfig')
  expect(await readFile(join(out, 'tests', 'checkout.spec.ts'), 'utf8')).toContain('test(')
  await checkA11y(page)
})
