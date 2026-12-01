import { defineConfig, devices } from '@playwright/test'

/** Tests of Allgreen's own interface: Chromium only (the browser matrix is the product's job). Needs `pnpm build`. */
export default defineConfig({
  testDir: '.',
  outputDir: '../test-results/e2e',
  workers: 1,
  // CI machines are slower and busier: one more try, and the report still names the flaky test
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], locale: 'en-US', trace: 'retain-on-failure' },
})
