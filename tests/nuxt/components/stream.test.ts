import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { StreamReactions } from '#components'

const openReactions = (own: StreamReaction | null, react = vi.fn(async () => {})) =>
  mountSuspended(StreamReactions, { props: { reactions: { likes: 12, dislikes: 3, own }, react } })

describe('StreamReactions', () => {
  it('shows the counts and the own reaction', async () => {
    const wrapper = await openReactions('like')
    const [like, dislike] = wrapper.findAll('button')

    expect(like!.attributes()).toMatchObject({ 'aria-label': 'Podoba mi się: 12', 'aria-pressed': 'true' })
    expect(dislike!.attributes()).toMatchObject({ 'aria-label': 'Nie podoba mi się: 3', 'aria-pressed': 'false' })
  })

  it('changes the reaction, and takes it back when clicked again', async () => {
    const react = vi.fn(async () => {})
    const wrapper = await openReactions('like', react)
    const [like, dislike] = wrapper.findAll('button')

    await dislike!.trigger('click')
    await flushPromises()
    await like!.trigger('click')
    expect(react.mock.calls).toEqual([['dislike'], [null]])
  })

  it('says why the reaction was refused', async () => {
    const react = vi.fn().mockRejectedValue({ code: 'chat.rate_limited' })
    const wrapper = await openReactions(null, react)
    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role=alert]').text()).toContain('Za szybko')
  })
})
