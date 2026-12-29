import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AppSnackbar, FollowButton } from '#components'

import { createUser } from './createUser'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useSessionApi', () => () => createApi(api as unknown as typeof $fetch))

const createChannel = (id: string) => ({
  owner: { id, username: id, avatar_key: null, avatar_placeholder: null },
  followers: 5
})
const marta = createChannel('marta')
const olek = createChannel('olek')

/** What the backend says to the next change. The list is what it has saved. */
function answer(change: Promise<unknown>, saved = [marta, olek]) {
  api.mockImplementation((_path: string, options?: object) => (options ? change : Promise.resolve(saved)))
}

beforeEach(() => {
  api.mockReset()
  useUserStore().user = createUser()
  useFollowingStore().items = [marta, olek]
})

describe('following a channel', () => {
  it('shows the change before the backend answers', async () => {
    const { promise, resolve } = Promise.withResolvers<void>()
    answer(promise, [olek])
    const button = await mountSuspended(FollowButton, { props: { owner: marta.owner } })
    await button.trigger('click')
    expect(button.text()).toBe('Obserwuj')

    // A second click changes nothing until then.
    await button.trigger('click')
    expect(api).toHaveBeenCalledExactlyOnceWith('/users/marta/follow', { method: 'DELETE' })
    resolve()
    await flushPromises()
    expect(useFollowingStore().items).toEqual([olek])
  })

  it('takes the change back and says so when it fails', async () => {
    answer(Promise.reject({ status: 500 }))
    const snackbar = await mountSuspended(AppSnackbar)
    const button = await mountSuspended(FollowButton, { props: { owner: marta.owner } })
    await button.trigger('click')
    await flushPromises()

    expect(button.text()).toBe('Obserwujesz')
    expect(useFollowingStore().ids).toEqual(['marta', 'olek'])
    expect(snackbar.text()).toContain('Nie udało się przestać obserwować kanału marta.')
  })

  it('does not complain when another tab has done it first', async () => {
    answer(Promise.reject({ status: 404, data: { code: 'follow.not_following' } }), [olek])
    await expect(useFollowingStore().toggle(marta.owner)).resolves.toBeUndefined()
    await flushPromises()
    expect(useFollowingStore().ids).toEqual(['olek'])
  })
})
