import { io, type Socket } from 'socket.io-client'

export interface ChatMessage {
  id: string
  authorId: string
  streamId: string
  body: string
  createdAt: string
  updatedAt?: string
  /** MOCK from here on: the backend sends none of these yet. */
  author?: UserSummary
  moderator?: boolean
  /** In a recording, the second it was written in. */
  at?: number
}

export interface RemovedMessage extends ChatMessage {
  deletedAt: string
  deletedBy: string
}

export interface ChatBlock {
  userId: string
  blockedBy: string
  expiresAt: string
}

interface ChatError {
  code: string
  message: string
}

type Ack<Result> = (result: Result | ChatError) => void

interface ServerEvents {
  'chat.message.sent': (message: ChatMessage) => void
  'chat.message.edited': (message: Pick<ChatMessage, 'id' | 'body'> & { updatedAt: string }) => void
  'chat.message.deleted': (message: Pick<ChatMessage, 'id'>) => void
  'chat.message.restored': (message: ChatMessage) => void
  'chat.block.placed': (block: Pick<ChatBlock, 'userId' | 'expiresAt'>) => void
  'chat.block.lifted': (block: Pick<ChatBlock, 'userId'>) => void
  'stream.ended': (stream: { streamId: string; endedAt: string }) => void
}

export interface ChatPermissions {
  canDelete: boolean
  canRestore: boolean
  canBlock: boolean
}

interface ChatJoined extends ChatPermissions {
  messages: ChatMessage[]
  blockedUntil: string | null
}

// Always send these with an ack: it is the only answer to a payload that the backend rejects.
interface ClientEvents {
  'chat:join': (data: { streamId: string }, ack: Ack<ChatJoined>) => void
  'chat:send': (data: { streamId: string; body: string }, ack: Ack<{ id: string }>) => void
  'chat:delete': (data: { streamId: string; messageId: string }, ack: Ack<{ id: string }>) => void
  'chat:restore': (data: { streamId: string; messageId: string }, ack: Ack<ChatMessage>) => void
  'chat:block': (data: { streamId: string; userId: string; seconds: number }, ack: Ack<{ expiresAt: string }>) => void
  'chat:unblock': (data: { streamId: string; userId: string }, ack: Ack<{ userId: string }>) => void
  'chat:moderation': (data: { streamId: string }, ack: Ack<{ messages: RemovedMessage[]; blocks: ChatBlock[] }>) => void
}

/** The chat of one stream, connected for as long as the component is mounted. */
export function useChat(streamId: string, onEnded?: () => void) {
  const { user } = storeToRefs(useUserStore())
  const refresh = useRefresh()

  const messages = ref<ChatMessage[]>([])
  const permissions = ref<ChatPermissions>()
  /** Until then the user can only read. */
  const blockedUntil = ref<string | null>(null)
  const status = ref<'connecting' | 'joined' | 'not_live' | 'not_found' | 'failed'>('connecting')

  const socket: Socket<ServerEvents, ClientEvents> = io(new URL(useRuntimeConfig().public.apiBase).origin, {
    autoConnect: false,
    transports: ['websocket'],
    withCredentials: true
  })

  async function join() {
    status.value = 'connecting'
    try {
      const result = await socket.timeout(5000).emitWithAck('chat:join', { streamId })
      if ('code' in result) {
        status.value =
          result.code === 'chat.stream.not_live'
            ? 'not_live'
            : result.code === 'chat.stream.not_found' || result.code === 'chat.payload.invalid'
              ? 'not_found'
              : 'failed'
      } else {
        messages.value = result.messages
        permissions.value = result
        setBlockedUntil(result.blockedUntil)
        status.value = 'joined'
      }
    } catch {
      status.value = 'failed'
    }
  }

  async function send(body: string) {
    const result = await socket.timeout(5000).emitWithAck('chat:send', { streamId, body })
    if ('code' in result) throw result
    // The backend sends the message only to the others.
    addChatMessage(messages.value, {
      id: result.id,
      authorId: user.value!.id,
      streamId,
      body,
      createdAt: new Date().toISOString()
    })
  }

  async function remove(messageId: string) {
    const result = await socket.timeout(5000).emitWithAck('chat:delete', { streamId, messageId })
    if ('code' in result) throw result
    drop(messageId)
  }

  const { start: unblockLater, stop: keepBlocked } = useTimeoutFn(
    () => {
      blockedUntil.value = null
    },
    () => Math.max(0, Date.parse(blockedUntil.value!) - Date.now()),
    { immediate: false }
  )

  function setBlockedUntil(expiresAt: string | null) {
    blockedUntil.value = expiresAt
    if (expiresAt) unblockLater()
    else keepBlocked()
  }

  /** Refused without the matching one of `permissions`. */
  const moderation = {
    async restore(messageId: string) {
      const result = await socket.timeout(5000).emitWithAck('chat:restore', { streamId, messageId })
      if ('code' in result) throw result
      insertChatMessage(messages.value, result)
    },
    async block(userId: string, seconds: number) {
      const result = await socket.timeout(5000).emitWithAck('chat:block', { streamId, userId, seconds })
      if ('code' in result) throw result
      return result.expiresAt
    },
    async unblock(userId: string) {
      const result = await socket.timeout(5000).emitWithAck('chat:unblock', { streamId, userId })
      if ('code' in result) throw result
    },
    /** What can still be undone. */
    async list() {
      const result = await socket.timeout(5000).emitWithAck('chat:moderation', { streamId })
      if ('code' in result) throw result
      return result
    }
  }

  function drop(messageId: string) {
    messages.value = messages.value.filter(({ id }) => id !== messageId)
  }

  socket.on('connect', join)
  socket.on('chat.message.sent', message => addChatMessage(messages.value, message))
  socket.on('chat.message.edited', ({ id, body, updatedAt }) => {
    const message = messages.value.find(message => message.id === id)
    if (message) Object.assign(message, { body, updatedAt })
  })
  socket.on('chat.message.deleted', ({ id }) => drop(id))
  socket.on('chat.message.restored', message => insertChatMessage(messages.value, message))
  // The whole room hears about every block.
  socket.on('chat.block.placed', ({ userId, expiresAt }) => {
    if (userId === user.value?.id) setBlockedUntil(expiresAt)
  })
  socket.on('chat.block.lifted', ({ userId }) => {
    if (userId === user.value?.id) setBlockedUntil(null)
  })
  socket.on('stream.ended', () => onEnded?.())

  // The backend disconnects the socket when the access token expires, and then refuses the old token.
  socket.on('disconnect', reason => {
    if (reason === 'io client disconnect') return
    status.value = 'connecting'
    if (reason === 'io server disconnect') socket.connect()
  })
  socket.on('connect_error', async () => {
    // Otherwise it is the network, and the socket tries again by itself.
    if (socket.active) return
    try {
      await refresh()
      socket.connect()
    } catch {
      status.value = 'failed'
    }
  })

  onMounted(() => socket.connect())
  onBeforeUnmount(() => socket.disconnect())

  return { messages, status, permissions, blockedUntil, join, send, remove, moderation }
}
