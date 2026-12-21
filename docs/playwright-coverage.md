# Playwright coverage

Allgreen's goal is to let people who do not write code use **all of Playwright**. This file measures how far it is:
every capability Playwright gives a test author, what Allgreen offers for it, and its status. It is checked against
Playwright **1.65** (`Page`, `Locator`, `expect` and the test options).

**Legend:** ✅ covered · 🟡 partly covered · ❌ not yet · ➖ left out on purpose (plumbing for developers, or against
the no-code promise; not counted).

**Score:** (✅ + ½ 🟡) ÷ (✅ + 🟡 + ❌). A test (`src/core/coverage.test.ts`) checks that the summary below matches
the rows.

## Summary

<!-- coverage-summary:start -->

| Area                         | ✅     | 🟡    | ❌     | ➖     | Coverage |
| ---------------------------- | ------ | ----- | ------ | ------ | -------- |
| Navigation                   | 4      | 0     | 1      | 1      | 80 %     |
| Actions                      | 18     | 0     | 0      | 4      | 100 %    |
| Finding elements             | 11     | 1     | 1      | 0      | 88 %     |
| Checks                       | 18     | 1     | 6      | 5      | 74 %     |
| Pages, tabs, frames, dialogs | 5      | 1     | 1      | 1      | 79 %     |
| Browsers and devices         | 3      | 1     | 0      | 0      | 88 %     |
| Simulated conditions         | 3      | 1     | 4      | 1      | 44 %     |
| Connection to the site       | 2      | 0     | 4      | 2      | 33 %     |
| Sessions and sign-in         | 1      | 0     | 2      | 0      | 33 %     |
| Network and APIs             | 0      | 0     | 5      | 1      | 0 %      |
| Test data and reuse          | 1      | 2     | 3      | 0      | 33 %     |
| Running                      | 7      | 0     | 1      | 2      | 88 %     |
| Reports and debugging        | 9      | 0     | 0      | 2      | 100 %    |
| Writing tests                | 3      | 1     | 1      | 1      | 70 %     |
| **Total**                    | **85** | **8** | **29** | **20** | **73 %** |

<!-- coverage-summary:end -->

## Navigation

| Capability                          | Playwright                      | Status | In Allgreen / notes                                                       |
| ----------------------------------- | ------------------------------- | ------ | ------------------------------------------------------------------------- |
| Open a page                         | `page.goto`                     | ✅     | “Go to” step                                                              |
| Check where the browser went        | `page.waitForURL`, `toHaveURL`  | ✅     | “Check the page”: the address contains a text, or is exactly that address |
| Go back, go forward                 | `page.goBack`, `page.goForward` | ✅     | “Go back” and “Go forward” steps                                          |
| Reload the page                     | `page.reload`                   | ✅     | “Reload the page” step                                                    |
| Wait for the page to finish loading | `page.waitForLoadState`         | ❌     | Steps already wait for what they act on                                   |
| Write the page's HTML               | `page.setContent`               | ➖     | Tests a site, not a snippet                                               |

## Actions

| Capability                 | Playwright                             | Status | In Allgreen / notes                                                               |
| -------------------------- | -------------------------------------- | ------ | --------------------------------------------------------------------------------- |
| Click                      | `click`                                | ✅     | “Click” step                                                                      |
| Type a value in a field    | `fill`                                 | ✅     | “Fill in” step, a secret allowed                                                  |
| Press a key or a shortcut  | `press`, `keyboard.press`              | ✅     | “Press a key” step, on an element or the page                                     |
| Check or uncheck           | `check`, `uncheck`, `setChecked`       | ✅     | “Check a box” step                                                                |
| Choose an option in a list | `selectOption`                         | ✅     | “Choose in a list” step                                                           |
| Choose several options     | `selectOption([…])`                    | ✅     | “Several options”                                                                 |
| Wait a moment              | `page.waitForTimeout`                  | ✅     | “Wait a moment” (a fixed time) and “Wait until…” an element appears or disappears |
| Double-click               | `dblclick`                             | ✅     | “Click”, double                                                                   |
| Right-click                | `click({ button: 'right' })`           | ✅     | “Click”, right                                                                    |
| Hover                      | `hover`                                | ✅     | “Hover over an element”                                                           |
| Type one key at a time     | `pressSequentially`                    | ✅     | “Fill in”, key by key                                                             |
| Clear a field              | `clear`                                | ✅     | “Fill in” with nothing reads “Clear”                                              |
| Upload a file              | `setInputFiles`                        | ✅     | The file is kept in the project (`allgreen/files/`)                               |
| Drag and drop              | `dragTo`, `page.dragAndDrop`           | ✅     | “Drag and drop”                                                                   |
| Scroll to an element       | `scrollIntoViewIfNeeded`               | ✅     | “Scroll to an element”                                                            |
| Scroll the page            | `mouse.wheel`                          | ✅     | “Scroll the page” up or down by screens                                           |
| Tap (touch screens)        | `tap`                                  | ✅     | “Tap an element”: a touch on a phone or tablet, a click on a computer             |
| Focus a field              | `focus`                                | ✅     | “Focus an element”                                                                |
| Mouse by coordinates       | `mouse.move`, `mouse.down`, `mouse.up` | ➖     | Breaks as soon as the layout moves                                                |
| Send a raw DOM event       | `dispatchEvent`                        | ➖     | Plumbing                                                                          |
| Select text, insert text   | `selectText`, `keyboard.insertText`    | ➖     | Rarely what a test means                                                          |
| Hold a key down            | `keyboard.down`, `keyboard.up`         | ➖     | Shortcuts are covered by “Press a key”                                            |

## Finding elements

| Capability                            | Playwright                  | Status | In Allgreen / notes                                          |
| ------------------------------------- | --------------------------- | ------ | ------------------------------------------------------------ |
| By kind and name (button “Buy”)       | `getByRole`                 | ✅     |                                                              |
| By field label                        | `getByLabel`                | ✅     |                                                              |
| By visible text                       | `getByText`                 | ✅     |                                                              |
| By placeholder                        | `getByPlaceholder`          | ✅     |                                                              |
| Exact text or containing it           | `{ exact }`                 | ✅     |                                                              |
| Inside an area (the “Product B” card) | `locator.getBy…` (chaining) | ✅     | “Within”                                                     |
| The n-th of several                   | `nth`, `first`, `last`      | ✅     | n-th, first, last                                            |
| By image description                  | `getByAltText`              | ✅     | “Its image description”                                      |
| By tooltip                            | `getByTitle`                | ✅     | “Its tooltip”                                                |
| By test id                            | `getByTestId`               | ✅     | “Its test id”, the usual `data-testid` attribute             |
| By CSS or XPath                       | `locator('css=…')`          | ✅     | “Its code in the page (advanced)”, last of the list          |
| Among several, the one that contains… | `filter({ hasText, has })`  | 🟡     | “That contains the text”; not yet “that contains an element” |
| Either one, both                      | `or`, `and`                 | ❌     | A banner that may or may not show                            |

## Checks

| Capability                                  | Playwright                                              | Status | In Allgreen / notes                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Is visible                                  | `toBeVisible`                                           | ✅     |                                                                                                                                          |
| Is hidden or gone                           | `toBeHidden`                                            | ✅     |                                                                                                                                          |
| A field's value                             | `toHaveValue`                                           | ✅     | A secret allowed                                                                                                                         |
| Page address                                | `toHaveURL`                                             | ✅     | Contains, or exactly                                                                                                                     |
| Page title                                  | `toHaveTitle`                                           | ✅     | Contains, or exactly                                                                                                                     |
| An element's text                           | `toHaveText`, `toContainText`                           | ✅     | “Check an element”: contains a text, or exactly                                                                                          |
| How many there are                          | `toHaveCount`                                           | ✅     |                                                                                                                                          |
| Enabled, disabled                           | `toBeEnabled`, `toBeDisabled`                           | ✅     |                                                                                                                                          |
| Checked                                     | `toBeChecked`                                           | ✅     |                                                                                                                                          |
| Editable                                    | `toBeEditable`                                          | ✅     |                                                                                                                                          |
| Empty                                       | `toBeEmpty`                                             | ✅     |                                                                                                                                          |
| Has the keyboard focus                      | `toBeFocused`                                           | ✅     |                                                                                                                                          |
| On screen without scrolling                 | `toBeInViewport`                                        | ✅     |                                                                                                                                          |
| Present in the page, even hidden            | `toBeAttached`                                          | ✅     |                                                                                                                                          |
| An attribute (a link's address…)            | `toHaveAttribute`                                       | ✅     |                                                                                                                                          |
| Several values of a list                    | `toHaveValues`                                          | ✅     | “Check a field”, several values                                                                                                          |
| Accessible name, description, error message | `toHaveAccessibleName`, `…Description`, `…ErrorMessage` | ❌     |                                                                                                                                          |
| Kind of element                             | `toHaveRole`                                            | ❌     |                                                                                                                                          |
| Looks the same as before (page)             | `expect(page).toHaveScreenshot`                         | ✅     | “Check the page”: looks the same, the whole page or what is on screen, areas to ignore, how strict; references in `allgreen/references/` |
| Looks the same as before (element)          | `expect(locator).toHaveScreenshot`                      | ✅     | “Check an element”: looks the same                                                                                                       |
| Structure the same as before                | `toMatchAriaSnapshot`                                   | ❌     |                                                                                                                                          |
| The opposite of a check                     | `expect(…).not`                                         | 🟡     | Every check of an element; not yet the page or a field                                                                                   |
| Keep going after a failed check             | `expect.soft`                                           | ❌     |                                                                                                                                          |
| Wait until a check passes                   | `expect.poll`, `toPass`                                 | ❌     |                                                                                                                                          |
| A response is OK                            | `toBeOK`                                                | ❌     |                                                                                                                                          |
| CSS class, CSS property                     | `toHaveClass`, `toContainClass`, `toHaveCSS`            | ➖     | How a page is built, not what it shows                                                                                                   |
| Id                                          | `toHaveId`                                              | ➖     | Same                                                                                                                                     |
| JavaScript property                         | `toHaveJSProperty`                                      | ➖     | Plumbing                                                                                                                                 |
| Values in code                              | `toBe`, `toEqual`, `toMatch`…                           | ➖     | Code, not a page                                                                                                                         |
| Custom matchers                             | `expect.extend`                                         | ➖     | Code                                                                                                                                     |

## Pages, tabs, frames, dialogs

| Capability                                           | Playwright                                                   | Status | In Allgreen / notes                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------ | ------ | ------------------------------------------------------------------------------------ |
| A link that opens a new tab or window                | `context.waitForEvent('page')`, `page.waitForEvent('popup')` | ✅     | “Opens a new tab” on a click (the recorder sets it); “Go back to the first tab”      |
| Inside a frame (embedded payment form…)              | `frameLocator`, `contentFrame`                               | ✅     | “Where is it?”: in an embedded frame, by its title or position                       |
| Accept or dismiss a browser dialog                   | `page.on('dialog')`                                          | ✅     | “Answer the next dialog” (accept, dismiss, type an answer); a check of its message   |
| Download a file                                      | `page.waitForEvent('download')`                              | ✅     | “Downloads a file” on a click, its name checked; the file kept in the report         |
| Close something that pops up anytime (cookie banner) | `page.addLocatorHandler`                                     | ✅     | Project settings, “Banners and surprises”: what shows, and what to click to close it |
| No error in the page's console                       | `page.on('pageerror')`, `consoleMessages`                    | 🟡     | “Fail when the page has an error” (JavaScript errors); not yet console messages      |
| Several pages at once (two users chatting)           | `context.newPage`, `browser.newContext`                      | ❌     |                                                                                      |
| Save the page as PDF                                 | `page.pdf`                                                   | ➖     | Not a check                                                                          |

## Browsers and devices

| Capability                        | Playwright    | Status | In Allgreen / notes                                                                                  |
| --------------------------------- | ------------- | ------ | ---------------------------------------------------------------------------------------------------- |
| Chromium, Firefox, WebKit         | `browserName` | ✅     | Every plan on each chosen browser                                                                    |
| Emulated devices (iPhone, Pixel…) | `devices[…]`  | ✅     | Every device Playwright knows                                                                        |
| Real Chrome or Edge               | `channel`     | ✅     | Project settings, “Chromium plans run in”: Google Chrome or Microsoft Edge installed on the computer |
| Any window size                   | `viewport`    | 🟡     | The computer’s screen size; phones and tablets keep their own                                        |

## Simulated conditions

| Capability                              | Playwright                                  | Status | In Allgreen / notes                                     |
| --------------------------------------- | ------------------------------------------- | ------ | ------------------------------------------------------- |
| Language                                | `locale`                                    | ✅     | Project settings, “Language of the browser”             |
| Time zone                               | `timezoneId`                                | ✅     | Project settings, “Time zone”                           |
| Location                                | `geolocation`                               | ❌     |                                                         |
| Permissions (camera, notifications…)    | `permissions`                               | ❌     |                                                         |
| Dark mode                               | `colorScheme`                               | ✅     | Project settings, “Look”: light or dark                 |
| Reduced motion, forced colors, contrast | `reducedMotion`, `forcedColors`, `contrast` | 🟡     | “Reduce motion”; not yet forced colors or more contrast |
| No network                              | `offline`                                   | ❌     |                                                         |
| Time set or stopped                     | `page.clock`                                | ❌     | “It is Christmas Eve”                                   |
| JavaScript turned off                   | `javaScriptEnabled`                         | ➖     | Rare                                                    |

## Connection to the site

| Capability                           | Playwright           | Status | In Allgreen / notes                                                             |
| ------------------------------------ | -------------------- | ------ | ------------------------------------------------------------------------------- |
| Sign in with HTTP authentication     | `httpCredentials`    | ✅     | The password is a secret                                                        |
| Another user agent                   | `userAgent`          | ❌     |                                                                                 |
| Extra headers on every request       | `extraHTTPHeaders`   | ❌     |                                                                                 |
| Client certificates                  | `clientCertificates` | ❌     |                                                                                 |
| Through a proxy                      | `proxy`              | ❌     |                                                                                 |
| Sites with a self-signed certificate | `ignoreHTTPSErrors`  | ✅     | “Accept a certificate the browser does not trust”, for test and staging servers |
| Ignore the page's security policy    | `bypassCSP`          | ➖     | Plumbing                                                                        |
| Service workers                      | `serviceWorkers`     | ➖     | Plumbing                                                                        |

## Sessions and sign-in

| Capability                                 | Playwright                     | Status | In Allgreen / notes                      |
| ------------------------------------------ | ------------------------------ | ------ | ---------------------------------------- |
| Sign in once, every plan starts signed in  | `storageState`, setup projects | ✅     | The project's sign-in plan               |
| Several signed-in people (admin, customer) | several `storageState`         | ❌     |                                          |
| Set or clear cookies                       | `addCookies`, `clearCookies`   | ❌     | “The cookie banner was already accepted” |

## Network and APIs

| Capability                       | Playwright                          | Status | In Allgreen / notes                    |
| -------------------------------- | ----------------------------------- | ------ | -------------------------------------- |
| Block requests (ads, analytics)  | `page.route` + `abort`              | ❌     |                                        |
| Answer in place of the server    | `route.fulfill`                     | ❌     | “What if the payment service is down?” |
| Wait for a request or a response | `waitForRequest`, `waitForResponse` | ❌     |                                        |
| Replay a recorded session        | `routeFromHAR`                      | ❌     |                                        |
| Call an API and check its answer | `request`, `toBeOK`                 | ❌     |                                        |
| WebSocket mocks                  | `routeWebSocket`                    | ➖     | Plumbing                               |

## Test data and reuse

| Capability                                | Playwright                  | Status | In Allgreen / notes                        |
| ----------------------------------------- | --------------------------- | ------ | ------------------------------------------ |
| Passwords and keys kept out of plans      | environment variables       | ✅     | Secrets, in the system keychain in the app |
| Prepare before the plans                  | setup projects, `beforeAll` | 🟡     | The sign-in plan only                      |
| Run some of the plans                     | `grep`, file filters        | 🟡     | One plan or all; no tags                   |
| Use a plan inside another                 | functions, `test.step`      | ❌     |                                            |
| The same plan for each row of a table     | parametrized tests          | ❌     |                                            |
| Values made at run time (a unique email…) | code                        | ❌     |                                            |

## Running

| Capability                              | Playwright                                   | Status | In Allgreen / notes                                                     |
| --------------------------------------- | -------------------------------------------- | ------ | ----------------------------------------------------------------------- |
| Plans run side by side                  | `workers`, `fullyParallel`                   | ✅     |                                                                         |
| Try a failed plan again                 | `retries`                                    | ✅     | Project settings: 0, 1 or 2 new tries                                   |
| Time limits                             | `timeout`, `actionTimeout`, `expect.timeout` | ✅     | Project settings: patience, in seconds, for actions and checks          |
| Watch the browser while it runs         | `headless: false`                            | ✅     | “Run options”: watch it, on one browser and device, slowed down         |
| Pause on a step, go step by step        | `page.pause`, `--debug`                      | ✅     | Step by step, driven from Allgreen: continue, play all, stop            |
| Run a plan several times (is it flaky?) | `repeatEach`                                 | ✅     | “Run options”: repeat it 2 to 10 times; the report says how many passed |
| Stop after N failures                   | `maxFailures`                                | ✅     | Project settings                                                        |
| Start the site before the run           | `webServer`                                  | ❌     |                                                                         |
| Several machines                        | `shard`                                      | ➖     | For CI, where the export goes                                           |
| Projects, global setup, tsconfig…       | config                                       | ➖     | Plumbing                                                                |

## Reports and debugging

| Capability                            | Playwright                                 | Status | In Allgreen / notes                                           |
| ------------------------------------- | ------------------------------------------ | ------ | ------------------------------------------------------------- |
| A report of every result              | reporters                                  | ✅     | Per plan × browser × device, in plain words                   |
| Screenshot of a failure               | `screenshot: 'only-on-failure'`            | ✅     |                                                               |
| Video of a failure                    | `video: 'retain-on-failure'`               | ✅     |                                                               |
| Video of every test                   | `video: 'on'`                              | ✅     | “Film each plan” when launching a run                         |
| Network of every test, in a file      | `recordHar`                                | ✅     | “Also record the network” when launching a run                |
| Trace of a failure                    | `trace: 'retain-on-failure'`, trace viewer | ✅     | Opened from the app                                           |
| Screenshot on demand                  | `page.screenshot`                          | ✅     | “Screenshot” step                                             |
| Whole-page screenshot                 | `screenshot({ fullPage })`                 | ✅     | “Take a screenshot”: the whole page                           |
| Screenshot of one element             | `locator.screenshot`                       | ✅     | “Take a screenshot”: one element                              |
| Reports for other tools (JUnit, HTML) | `reporter`                                 | ➖     | For technical teams: the exported Playwright project has them |
| Custom attachments and annotations    | `testInfo.attach`, annotations             | ➖     | Code                                                          |

## Writing tests

| Capability                     | Playwright                           | Status | In Allgreen / notes                                                              |
| ------------------------------ | ------------------------------------ | ------ | -------------------------------------------------------------------------------- |
| Record actions in a browser    | `codegen`                            | 🟡     | Chromium at desktop size, actions only                                           |
| Plans as Playwright code       | —                                    | ✅     | `allgreen export`                                                                |
| Readable steps in the report   | `test.step`                          | ✅     | Every step is a sentence                                                         |
| Record checks too              | `codegen` assertions                 | ❌     |                                                                                  |
| Pick an element by clicking it | `page.pickLocator`, codegen's picker | ✅     | “Choose in the page” on an element: a click in a browser window fills the fields |
| UI mode, VS Code extension     | —                                    | ➖     | Allgreen is that interface                                                       |
