import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { BlockedUsersPanel } from '#components'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useSessionApi', () => () => createApi(api as unknown as typeof $fetch))

const olek = { id: 'olek', username: 'olek', avatar_key: null, avatar_placeholder: null }
let blocked: UserSummary[]

beforeEach(() => {
  blocked = []
  clearNuxtData('blocked-users')
  api.mockReset().mockImplementation(async (_path: string, { method = 'GET' } = {}) => {
    if (method === 'POST') blocked = [olek]
    if (method === 'DELETE') blocked = []
    return [...blocked]
  })
})

async function open() {
  const wrapper = await mountSuspended(BlockedUsersPanel)
  return {
    wrapper,
    dialog: wrapper.get('dialog'),
    async ask(name: string) {
      await wrapper.get('input').setValue(name)
      await wrapper.get('[type=submit]').trigger('click')
      await flushPromises()
    },
    confirm: () => wrapper.findAll('dialog button').at(-1)!.trigger('click')
  }
}

describe('BlockedUsersPanel', () => {
  it('asks before it blocks an account, and unblocks it', async () => {
    const { ask, confirm, dialog, wrapper } = await open()

    await ask('olek')
    expect(dialog.get('h2').text()).toBe('Zablokować konto olek?')
    expect(blocked).toEqual([])

    await confirm()
    await vi.waitFor(() => expect(wrapper.get('li').text()).toContain('olek'))
    expect(api).toHaveBeenCalledWith('/users/blocked', { method: 'POST', body: { username: 'olek' } })

    await wrapper.get('[aria-label="Odblokuj konto: olek"]').trigger('click')
    await vi.waitFor(() => expect(wrapper.find('li').exists()).toBe(false))
    expect(api).toHaveBeenCalledWith('/users/blocked/olek', { method: 'DELETE' })
  })

  it('does not ask about an account without a name', async () => {
    const { ask, dialog, wrapper } = await open()

    await ask(' ')
    expect(dialog.element).toHaveProperty('open', false)
    await vi.waitFor(() => expect(wrapper.text()).toContain('Wpisz nazwę użytkownika.'))
  })

  it('says why an account was not blocked', async () => {
    const { ask, confirm, dialog } = await open()
    api.mockRejectedValueOnce({ status: 409, data: { code: 'user.block.protected' } })

    await ask('root')
    await confirm()
    await vi.waitFor(() => expect(dialog.get('[role=alert]').text()).toBe('Nie można zablokować administratora.'))
  })
})
