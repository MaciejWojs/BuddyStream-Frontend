import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createUser } from './createUser'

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

const message: ChatMessage = {
  id: 'message',
  author: { id: 'author', username: 'autor', avatar_key: null, avatar_placeholder: null },
  authorId: 'author',
  streamId: 'stream',
  body: 'Cześć',
  createdAt: '2026-12-23T20:00:00.000Z'
}
const permissions = { canDelete: false, canRestore: false, canBlock: false }
const reactions: StreamReactions = { likes: 2, dislikes: 1, own: 'like' }

const onChanged = vi.fn()
let wrapper: VueWrapper

async function openChat(answer: object = {}) {
  socket.emitWithAck.mockResolvedValueOnce({ messages: [], reactions, blockedUntil: null, ...permissions, ...answer })
  let chat!: ReturnType<typeof useChat>
  wrapper = await mountSuspended({
    setup() {
      chat = useChat('stream', { onChanged })
      return () => null
    }
  })
  await receive('connect')
  return chat
}

beforeEach(() => {
  useUserStore().user = createUser()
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

  it('does not connect a guest', async () => {
    useUserStore().user = null
    let status!: ReturnType<typeof useChat>['status']
    wrapper = await mountSuspended({
      setup() {
        status = useChat('stream').status
        return () => null
      }
    })

    expect(status.value).toBe('signed_out')
    expect(socket.connect).not.toHaveBeenCalled()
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

    expect(chat.messages.value).toMatchObject([{ id: 'own', author: { username: 'widz' }, body: 'Hej' }])
  })

  it('throws the refusal and keeps the message out of the chat', async () => {
    const chat = await openChat()
    socket.emitWithAck.mockResolvedValueOnce({ code: 'chat.rate_limited', message: '' })

    await expect(chat.send('Hej')).rejects.toMatchObject({ code: 'chat.rate_limited' })
    expect(chat.messages.value).toEqual([])
  })

  it('sends a message without an answer again with the same id', async () => {
    const chat = await openChat()
    const send = async (body: string) => {
      await chat.send(body).catch(() => {})
      return socket.emitWithAck.mock.lastCall![1].id
    }
    socket.emitWithAck.mockRejectedValueOnce(new Error('timeout'))
    const id = await send('Hej')

    socket.emitWithAck.mockImplementation(async (_event, { id }) => ({ id }))
    expect(await send('Hej')).toBe(id)
    expect(chat.messages.value).toHaveLength(1)
    // The same text written once more is another message.
    expect(await send('Hej')).not.toBe(id)
    expect(chat.messages.value).toHaveLength(2)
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

  it('passes on what the owner has changed in the stream', async () => {
    const chat = await openChat()
    const appearance = { title: 'Noc', description: 'Sowy', thumbnail_key: null, thumbnail_placeholder: null }
    await receive('stream.changed', { streamId: 'stream', ...appearance })
    expect(onChanged).toHaveBeenCalledWith(expect.objectContaining(appearance))
    expect(chat.status.value).toBe('joined')
  })

  it('keeps the own reaction when others react', async () => {
    const chat = await openChat()
    await receive('chat.reactions.changed', { streamId: 'stream', likes: 2, dislikes: 2 })
    expect(chat.reactions.value).toEqual({ likes: 2, dislikes: 2, own: 'like' })

    socket.emitWithAck.mockResolvedValueOnce({ likes: 1, dislikes: 2, own: null })
    await chat.react(null)
    expect(socket.emitWithAck).toHaveBeenLastCalledWith('chat:react', { streamId: 'stream', reaction: null })
    expect(chat.reactions.value).toEqual({ likes: 1, dislikes: 2, own: null })
  })

  it('shows the own changes at once, and takes them back when they are refused', async () => {
    const chat = await openChat({ messages: [message] })
    const refuse = async (change: () => Promise<unknown>, check: () => void) => {
      const { promise, reject } = Promise.withResolvers<void>()
      socket.emitWithAck.mockReturnValueOnce(promise)
      const changing = change()
      check()
      reject({ code: 'permission.denied' })
      await expect(changing).rejects.toEqual({ code: 'permission.denied' })
    }

    await refuse(
      () => chat.react('dislike'),
      () => expect(chat.reactions.value).toEqual({ likes: 1, dislikes: 2, own: 'dislike' })
    )
    expect(chat.reactions.value).toEqual(reactions)

    await refuse(
      () => chat.remove(message),
      () => expect(chat.messages.value).toEqual([])
    )
    expect(chat.messages.value).toEqual([message])

    const other = { ...message, id: 'other' }
    await refuse(
      () => chat.moderation.restore(other),
      () => expect(chat.messages.value).toHaveLength(2)
    )
    expect(chat.messages.value).toEqual([message])
  })

  it('takes over the permissions that change while the chat is open', async () => {
    const chat = await openChat()
    const granted = { canDelete: true, canRestore: true, canBlock: true }
    await receive('chat.permissions.changed', granted)
    expect(chat.permissions.value).toEqual(granted)
  })

  it('does not let a late answer to the join bring back old permissions', async () => {
    const chat = await openChat()
    const answer = Promise.withResolvers<object>()
    socket.emitWithAck.mockReturnValueOnce(answer.promise)
    await receive('connect')
    await receive('chat.permissions.changed', permissions)
    answer.resolve({ messages: [], reactions, blockedUntil: null, canDelete: true, canRestore: true, canBlock: true })
    await flushPromises()

    expect(chat.status.value).toBe('joined')
    expect(chat.permissions.value).toEqual(permissions)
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

  it('shows nothing of an answer or an event that it does not understand', async () => {
    const report = vi.spyOn(console, 'error').mockImplementation(() => {})
    const chat = await openChat({ messages: [{ ...message, body: null }] })
    expect(chat.status.value).toBe('failed')
    expect(chat.messages.value).toEqual([])

    await expect(receive('chat.message.sent', { id: 'message' })).rejects.toThrow()
    expect(chat.messages.value).toEqual([])
    expect(report).toHaveBeenCalledTimes(2)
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
