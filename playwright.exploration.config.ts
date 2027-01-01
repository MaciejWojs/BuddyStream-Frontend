import { defineConfig } from '@playwright/test'

import config from './playwright.config'

/** The backend and the app of the e2e tests, but one person at a time. */
export default defineConfig(config, {
  testDir: 'tests/exploration',
  outputDir: 'test-results/exploration',
  // This browser only signs in, and its trace would be in the way. Without `CHROME` it is the one from Playwright.
  use: { trace: 'off', launchOptions: { executablePath: process.env.CHROME } },
  workers: 1
})
