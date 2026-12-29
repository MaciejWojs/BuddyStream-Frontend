import { defineConfig, devices } from '@playwright/test'

/** The backend has to run already. By default it accepts browsers only from this address. */
const url = 'http://localhost:3001'

export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/requireBackend.ts',
  // By default half of the cores, which is only two in CI.
  workers: '100%',
  use: { ...devices['Desktop Chrome'], baseURL: url, locale: 'pl-PL', trace: 'retain-on-failure' },
  webServer: {
    command: 'bun run build && bun .output/server/index.mjs',
    env: { PORT: '3001' },
    url,
    reuseExistingServer: true,
    timeout: 180_000
  }
})
