import { spawn } from 'node:child_process'
import { once } from 'node:events'

import { type BrowserContext, chromium, expect, test } from '@playwright/test'

import { appUrl } from '../../playwright.config'
import { owner, signIn, signUp } from '../e2e/helpers'

const minutes = Number(process.env.MINUTES || 5)
test.setTimeout((minutes + 2) * 60_000)

/** Clicks and types at random for some minutes. The trace of the run stays in `test-results`. */
async function explore(context: BrowserContext, { width, height } = { width: 1440, height: 900 }) {
  const cookies = await context.cookies()
  // GitHub Actions does not let Chromium make its sandbox.
  const options = `--headless --no-sandbox --time-limit ${minutes}m --width ${width} --height ${height}`
  const bombadil = spawn(
    'bunx',
    ['bombadil', 'browser', 'test', appUrl, 'tests/exploration/specification.ts'].concat(
      options.split(' '),
      ['--output-path', test.info().outputPath('trace')],
      cookies.flatMap(({ name, value }) => ['--cookie', `${name}=${value}`])
    ),
    { stdio: 'inherit', env: { CHROME: chromium.executablePath(), ...process.env } }
  )
  const [code] = await once(bombadil, 'exit')
  expect(code, '2 means that a rule from specification.ts was broken').toBe(0)
}

test('guest', ({ context }) => explore(context))

test('viewer', async ({ page, context }) => {
  await signUp(page, 'olek')
  await explore(context)
})

test('viewer on a phone', async ({ page, context }) => {
  await signUp(page, 'ola')
  await explore(context, { width: 393, height: 852 })
})

test('streamer', async ({ page, context }) => {
  await signIn(page, owner)
  await explore(context)
})
