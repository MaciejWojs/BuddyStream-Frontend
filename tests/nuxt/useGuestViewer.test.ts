import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { createUser } from './createUser'

const { io, socket } = vi.hoisted(() => {
  const socket = { connect: vi.fn(), disconnect: vi.fn() }
  return { io: vi.fn(() => socket), socket }
})
vi.mock('socket.io-client', () => ({ io }))

const watch = () =>
  mountSuspended({
    setup() {
      useGuestViewer('stream')
      return () => null
    }
  })

afterEach(() => vi.clearAllMocks())

describe('useGuestViewer', () => {
  it('connects a guest until they leave the page', async () => {
    useUserStore().user = null
    const wrapper = await watch()
    expect(io).toHaveBeenCalledWith(
      expect.stringMatching(/\/guests$/),
      expect.objectContaining({ auth: { streamId: 'stream' } })
    )
    expect(socket.connect).toHaveBeenCalledOnce()

    wrapper.unmount()
    expect(socket.disconnect).toHaveBeenCalledOnce()
  })

  it('leaves signed-in users to the chat', async () => {
    useUserStore().user = createUser()
    const wrapper = await watch()
    expect(io).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})
