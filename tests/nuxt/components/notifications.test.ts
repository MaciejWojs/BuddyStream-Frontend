import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { NotificationsMenu } from '#components'

const notification: UserNotification = {
  id: '1',
  read: false,
  createdAt: '2026-12-23T20:00:00.000Z',
  stream: {
    id: 'stream',
    title: 'Noc w lesie',
    owner: { id: 'owner', username: 'marta', avatar_key: null, avatar_placeholder: null }
  }
}

const items = ref<UserNotification[]>([])
const latest = shallowRef<UserNotification>()
const markAllRead = vi.fn()
mockNuxtImport('useNotifications', () => () => ({
  items,
  latest,
  markAllRead,
  unread: computed(() => items.value.length)
}))

beforeEach(() => {
  items.value = []
  latest.value = undefined
  markAllRead.mockClear()
})

describe('NotificationsMenu', () => {
  it('announces a new one and says how many there are', async () => {
    const wrapper = await mountSuspended(NotificationsMenu)
    expect(wrapper.find('.toast').exists()).toBe(false)
    expect(wrapper.find('[aria-label="Powiadomienia, nowe: 1"]').exists()).toBe(false)

    items.value = [notification]
    latest.value = notification
    await nextTick()
    await nextTick()
    expect(wrapper.get('.toast').text()).toContain('Noc w lesie')
    expect(wrapper.find('[aria-label="Powiadomienia, nowe: 1"]').exists()).toBe(true)
  })

  it('marks them as read when the list closes, not when it opens', async () => {
    const wrapper = await mountSuspended(NotificationsMenu)
    await wrapper.get('[popover]').trigger('toggle', { newState: 'open' })
    expect(markAllRead).not.toHaveBeenCalled()

    await wrapper.get('[popover]').trigger('toggle', { newState: 'closed' })
    expect(markAllRead).toHaveBeenCalledOnce()
  })
})
