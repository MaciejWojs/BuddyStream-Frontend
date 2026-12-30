import { defineConfig, devices } from '@playwright/test'

// Not the ports of `bun run dev`, so the tests can run beside it.
export const apiPort = 3100
export const apiBase = `http://localhost:${apiPort}/api/v1`
export const appUrl = 'http://localhost:3101'
export const s3Port = 3102
export const assetsBase = `http://localhost:${s3Port}/assets`

export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/startBackend.ts',
  // By default half of the cores, which is only two in CI.
  workers: '100%',
  use: { ...devices['Desktop Chrome'], baseURL: appUrl, locale: 'pl-PL', trace: 'retain-on-failure' },
  webServer: {
    command: 'bun run build && bun .output/server/index.mjs',
    env: { PORT: '3101', NUXT_PUBLIC_API_BASE: apiBase, NUXT_PUBLIC_ASSETS_BASE: assetsBase },
    // Needs no backend, which starts later.
    url: `${appUrl}/login`,
    timeout: 180_000
  }
})
