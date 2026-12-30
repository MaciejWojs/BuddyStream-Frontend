import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { createUser } from './createUser'

const { navigateToMock } = vi.hoisted(() => ({ navigateToMock: vi.fn<(path: string) => void>() }))
mockNuxtImport('navigateTo', () => navigateToMock)

beforeEach(() => {
  navigateToMock.mockReset()
  useSnackbar().message.value = null
  useUserStore().user = createUser()
})
afterEach(() => vi.unstubAllGlobals())

const refuse = (status: number, code: string) =>
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ code }, { status })))

it('signs a blocked user out once and says why', async () => {
  refuse(403, 'auth.account.blocked')
  const refresh = useRefresh()

  const results = await Promise.allSettled([refresh(), refresh()])

  expect(results.map(({ status }) => status)).toEqual(['rejected', 'rejected'])
  expect(useUserStore().user).toBeNull()
  expect(useSnackbar().message.value).toEqual({ text: 'To konto jest zablokowane.' })
  expect(navigateToMock.mock.calls).toEqual([['/login']])
})

it('leaves the user where they are when the session has only expired', async () => {
  refuse(401, 'auth.refresh_token.invalid')

  await expect(useRefresh()()).rejects.toMatchObject({ status: 401 })
  expect(useUserStore().user).not.toBeNull()
  expect(navigateToMock).not.toHaveBeenCalled()
})
