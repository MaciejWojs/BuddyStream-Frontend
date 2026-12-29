import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ModeratorsPanel } from '#components'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useSessionApi', () => () => createApi(api as unknown as typeof $fetch))

const nina = { id: 'nina', username: 'nina_rysuje', avatar_key: null, avatar_placeholder: null }
let moderators: UserSummary[]

beforeEach(() => {
  moderators = []
  clearNuxtData('moderators')
  api.mockReset().mockImplementation(async (_path: string, { method = 'GET' } = {}) => {
    if (method === 'POST') moderators = [nina]
    if (method === 'DELETE') moderators = []
    return [...moderators]
  })
})

async function open() {
  const wrapper = await mountSuspended(ModeratorsPanel, { props: { title: 'Moderatorzy' } })
  return {
    wrapper,
    async add(name: string) {
      await wrapper.findAll('button').at(-1)!.trigger('click')
      await wrapper.get('input').setValue(name)
      await wrapper.get('form').trigger('submit')
    }
  }
}

describe('ModeratorsPanel', () => {
  it('adds and removes a moderator', async () => {
    const { add, wrapper } = await open()

    await add('nina_rysuje')
    await vi.waitFor(() => expect(wrapper.get('li').text()).toContain('nina_rysuje'))
    expect(api).toHaveBeenCalledWith('/users/me/moderators', { method: 'POST', body: { username: 'nina_rysuje' } })
    expect(wrapper.find('form').exists()).toBe(false)

    await wrapper.get('[aria-label="Usuń moderatora: nina_rysuje"]').trigger('click')
    await vi.waitFor(() => expect(wrapper.find('li').exists()).toBe(false))
    expect(api).toHaveBeenCalledWith('/users/me/moderators/nina', { method: 'DELETE' })
  })

  it('keeps the list when it cannot be read again', async () => {
    moderators = [nina]
    const { add, wrapper } = await open()
    await vi.waitFor(() => expect(wrapper.find('li').exists()).toBe(true))
    api.mockResolvedValueOnce(undefined).mockRejectedValueOnce({ status: 500 })

    await add('ada')
    await vi.waitFor(() => expect(wrapper.find('form').exists()).toBe(false))
    expect(wrapper.get('li').text()).toContain('nina_rysuje')
    expect(wrapper.text()).toContain('Nie udało się pobrać moderatorów.')
  })

  it('does not say that there are no moderators when they cannot be read', async () => {
    api.mockRejectedValueOnce({ status: 500 })
    const { wrapper } = await open()

    await vi.waitFor(() => expect(wrapper.text()).toContain('Nie udało się pobrać moderatorów.'))
  })

  it('says why somebody was not added', async () => {
    const { add, wrapper } = await open()
    api.mockRejectedValueOnce({ status: 409, data: { code: 'role.assignment.already_exists' } })

    await add('nina_rysuje')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Ta osoba jest już moderatorem.'))
  })
})
