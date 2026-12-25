import { mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AccountField, FollowButton } from '#components'

import { createUser } from '../createUser'

beforeEach(() => {
  useUserStore().user = createUser()
})

describe('AccountField', () => {
  async function save(answer: () => Promise<User>) {
    const send = vi.fn(answer)
    const wrapper = await mountSuspended(AccountField, {
      props: { name: 'username', label: 'Nazwa', schema: usernameSchema, save: send, taken: 'Ta nazwa jest zajęta.' }
    })
    await wrapper.get('input').setValue('nowa_nazwa')
    await wrapper.get('form').trigger('submit')
    await vi.waitFor(() => expect(send).toHaveBeenCalledWith('nowa_nazwa'))
    return wrapper
  }

  it('saves the value and shows the new one everywhere', async () => {
    const wrapper = await save(async () => createUser({ username: 'nowa_nazwa' }))
    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toBe('Zapisano.'))
    expect(useUserStore().user!.username).toBe('nowa_nazwa')
  })

  it('shows at the field that the value is taken', async () => {
    const wrapper = await save(() => Promise.reject({ status: 409 }))
    await vi.waitFor(() => expect(wrapper.get('.error').text()).toContain('Ta nazwa jest zajęta.'))
    expect(useUserStore().user!.username).toBe('widz')
  })

  it('shows any other failure below', async () => {
    const wrapper = await save(() => Promise.reject({ status: 500 }))
    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toContain('Nie udało się zapisać.'))
  })
})

describe('FollowButton', () => {
  const owner: UserSummary = { id: 'owner', username: 'marta', avatar_key: null, avatar_placeholder: null }

  it('is missing on the own channel', async () => {
    const wrapper = await mountSuspended(FollowButton, { props: { owner: createUser() } })
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('shows whether the user follows the channel', async () => {
    const following = useFollowingStore()
    following.items = []
    const wrapper = await mountSuspended(FollowButton, { props: { owner } })
    expect(wrapper.text()).toBe('Obserwuj')

    following.items = [{ owner, followers: 1 }]
    await nextTick()
    expect(wrapper.text()).toBe('Obserwujesz')
  })
})
