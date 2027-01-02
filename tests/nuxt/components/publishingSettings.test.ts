import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { PublishingSettings } from '#components'

import { createUser } from '../createUser'

const { create, getOwn, changePublishing } = vi.hoisted(() => ({
  create: vi.fn(),
  getOwn: vi.fn(),
  changePublishing: vi.fn()
}))
mockNuxtImport('useChannelsApi', () => () => ({ create, getOwn, changePublishing }))

let channel: { publishing: Publishing } | null

beforeEach(() => {
  useUserStore().user = null
  useUserStore().user = createUser()
  channel = { publishing: { streams: false, recordings: true } }
  clearNuxtData('own-channel')
  create.mockReset()
  getOwn.mockReset().mockImplementation(async () => channel)
  changePublishing.mockReset().mockImplementation(async (publishing: Publishing) => {
    channel = { publishing }
  })
})

describe('PublishingSettings', () => {
  it('changes one setting and keeps the old one when it is not saved', async () => {
    const wrapper = await mountSuspended(PublishingSettings)
    const [streams, recordings] = wrapper.findAll('input')
    await vi.waitFor(() => expect(recordings!.element).toHaveProperty('checked', true))

    await streams!.setValue(true)
    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toBe('Zapisano.'))
    expect(changePublishing).toHaveBeenCalledWith({ streams: true, recordings: true })
    expect(create).not.toHaveBeenCalled()

    changePublishing.mockRejectedValueOnce(new Error('offline'))
    await streams!.setValue(false)
    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toContain('Nie udało się zapisać'))
    expect(streams!.element).toHaveProperty('checked', true)
  })

  it('creates a channel for a user without one', async () => {
    channel = null
    const wrapper = await mountSuspended(PublishingSettings)
    await wrapper.get('input').setValue(true)

    await vi.waitFor(() => expect(changePublishing).toHaveBeenCalledWith({ streams: true, recordings: false }))
    expect(create).toHaveBeenCalledOnce()
  })
})
