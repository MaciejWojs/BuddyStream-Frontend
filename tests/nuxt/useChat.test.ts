import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { refresh, socket, handlers } = vi.hoisted(() => {
  const handlers = new Map<string, (data?: unknown) => unknown>()
  const socket = {
    active: false,
    on: (event: string, handler: (data?: unknown) => unknown) => handlers.set(event, handler),
    connect: vi.fn(),
    disconnect: vi.fn(),
    timeout: () => socket,
    emitWithAck: vi.fn()
  }
  return { refresh: vi.fn(), socket, handlers }
})
vi.mock('socket.io-client', () => ({ io: () => socket }))
mockNuxtImport('useRefresh', () => () => refresh)

const receive = async (event: string, data?: unknown) => {
  handlers.get(event)!(data)
  await flushPromises()
}

const viewer: User = {
  id: 'viewer',
  username: 'widz',
  email: 'widz@example.com',
  avatar_key: null,
  avatar_placeholder: null,
  createdAt: '2026-12-01T12:00:00.000Z',
  updatedAt: '2026-12-01T12:00:00.000Z'
}
const message: ChatMessage = {
  id: 'message',
  authorId: 'author',
  streamId: 'stream',
  body: 'Cześć',
  createdAt: '2026-12-23T20:00:00.000Z'
}
const permissions = { canDelete: false, canRestore: false, canBlock: false }

let wrapper: VueWrapper

async function openChat(answer: object = {}) {
  socket.emitWithAck.mockResolvedValueOnce({ messages: [], blockedUntil: null, ...permissions, ...answer })
  let chat!: ReturnType<typeof useChat>
  wrapper = await mountSuspended({
    setup() {
      chat = useChat('stream')
      return () => null
    }
  })
  await receive('connect')
  return chat
}

beforeEach(() => {
  useUserStore().user = viewer
})
afterEach(() => {
  wrapper.unmount()
  vi.useRealTimers()
  vi.resetAllMocks()
})

describe('useChat', () => {
  it('shows the history after joining', async () => {
    const chat = await openChat({ messages: [message] })

    expect(socket.emitWithAck).toHaveBeenCalledWith('chat:join', { streamId: 'stream' })
    expect(chat.status.value).toBe('joined')
    expect(chat.messages.value).toEqual([message])
  })

  it.each([
    ['chat.stream.not_live', 'not_live'],
    ['chat.stream.not_found', 'not_found'],
    ['chat.payload.invalid', 'not_found'],
    ['chat.unknown', 'failed']
  ])('turns the refusal %s into %s', async (code, status) => {
    const chat = await openChat({ code, message: '' })
    expect(chat.status.value).toBe(status)
  })

  it('adds the own message once the backend accepts it', async () => {
    const chat = await openChat()
    socket.emitWithAck.mockResolvedValueOnce({ id: 'own' })
    await chat.send('Hej')

    expect(chat.messages.value).toMatchObject([{ id: 'own', authorId: 'viewer', body: 'Hej' }])
  })

  it('throws the refusal and keeps the message out of the chat', async () => {
    const chat = await openChat()
    socket.emitWithAck.mockResolvedValueOnce({ code: 'chat.rate_limited', message: '' })

    await expect(chat.send('Hej')).rejects.toMatchObject({ code: 'chat.rate_limited' })
    expect(chat.messages.value).toEqual([])
  })

  it('applies what others do', async () => {
    const chat = await openChat()
    await receive('chat.message.sent', message)
    await receive('chat.message.edited', { id: 'message', body: 'Hej', updatedAt: '2026-12-23T20:01:00.000Z' })
    expect(chat.messages.value).toMatchObject([{ id: 'message', body: 'Hej' }])

    await receive('chat.message.deleted', { id: 'message' })
    expect(chat.messages.value).toEqual([])

    await receive('chat.message.restored', message)
    expect(chat.messages.value).toEqual([message])
  })

  it('lets the user write again when the block ends', async () => {
    const chat = await openChat()
    vi.useFakeTimers()
    const expiresAt = new Date(Date.now() + 60_000).toISOString()

    await handlers.get('chat.block.placed')!({ userId: 'somebody', expiresAt })
    expect(chat.blockedUntil.value).toBeNull()

    await handlers.get('chat.block.placed')!({ userId: 'viewer', expiresAt })
    expect(chat.blockedUntil.value).toBe(expiresAt)

    vi.advanceTimersByTime(60_000)
    expect(chat.blockedUntil.value).toBeNull()
  })

  it('renews the session when the backend refuses the token', async () => {
    await openChat()
    socket.connect.mockClear()
    await receive('connect_error')

    expect(refresh).toHaveBeenCalledOnce()
    expect(socket.connect).toHaveBeenCalledOnce()
  })

  it('fails when the session cannot be renewed', async () => {
    const chat = await openChat()
    socket.connect.mockClear()
    refresh.mockRejectedValueOnce(new Error())
    await receive('connect_error')

    expect(socket.connect).not.toHaveBeenCalled()
    expect(chat.status.value).toBe('failed')
  })
})
