import { v7 as createId } from 'uuid'

type ChatStatus = 'signed_out' | 'connecting' | 'joined' | 'not_live' | 'not_found' | 'failed'

const joinFailures: Record<string, ChatStatus> = {
  'chat.stream.not_live': 'not_live',
  'chat.stream.not_found': 'not_found',
  'chat.payload.invalid': 'not_found'
}

interface StreamListeners {
  onEnded?: () => void
  onChanged?: (appearance: StreamAppearance) => void
}

/** The chat of one stream, connected for as long as the component is mounted. */
export function useChat(streamId: string, { onEnded, onChanged }: StreamListeners = {}) {
  const { user, isLoggedIn } = storeToRefs(useUserStore())

  const messages = ref<ChatMessage[]>([])
  const permissions = ref<ChatPermissions>()
  const status = ref<ChatStatus>(isLoggedIn.value ? 'connecting' : 'signed_out')
  /** Until then the user can only read. */
  const blockedUntil = ref<string | null>(null)
  const reactions = ref<StreamReactions>({ likes: 0, dislikes: 0, own: null })

  const { socket, ask, listen } = useChatSocket(streamId, {
    onLost: () => {
      status.value = 'connecting'
    },
    onFailed: () => {
      status.value = 'failed'
    }
  })

  /** Came while joining, so it is newer than what the answer may say. */
  let newerPermissions: ChatPermissions | undefined

  async function join() {
    status.value = 'connecting'
    newerPermissions = undefined
    try {
      const joined = await ask('chat:join', {})
      messages.value = joined.messages
      permissions.value = newerPermissions ?? joined
      reactions.value = joined.reactions
      setBlockedUntil(joined.blockedUntil)
      status.value = 'joined'
    } catch (error) {
      status.value = joinFailures[(error as Partial<ChatError>).code ?? ''] ?? 'failed'
    }
  }

  /** Sent without an answer. The backend may have it, so the same text goes again with the same id. */
  let unanswered: { id: string; body: string } | undefined

  async function send(body: string) {
    if (unanswered?.body !== body) unanswered = { id: createId(), body }
    const { id } = await ask('chat:send', unanswered)
    unanswered = undefined
    // The backend sends the message only to the others.
    addChatMessage(messages.value, {
      id,
      author: user.value!,
      authorId: user.value!.id,
      streamId,
      body,
      createdAt: new Date().toISOString()
    })
  }

  // What the user does is shown at once, and taken back when the backend refuses.

  async function remove(message: ChatMessage) {
    drop(message.id)
    try {
      await ask('chat:delete', { messageId: message.id })
    } catch (error) {
      insertChatMessage(messages.value, message)
      throw error
    }
  }

  /** `null` takes the reaction back. */
  async function react(reaction: StreamReaction | null) {
    const before = reactions.value
    const count = (name: StreamReaction) => Number(reaction === name) - Number(before.own === name)
    reactions.value = {
      likes: before.likes + count('like'),
      dislikes: before.dislikes + count('dislike'),
      own: reaction
    }
    try {
      reactions.value = await ask('chat:react', { reaction })
    } catch (error) {
      reactions.value = before
      throw error
    }
  }

  /** Refused without the matching one of `permissions`. */
  const moderation = {
    async restore(message: ChatMessage) {
      insertChatMessage(messages.value, message)
      try {
        await ask('chat:restore', { messageId: message.id })
      } catch (error) {
        drop(message.id)
        throw error
      }
    },
    async block(userId: string, seconds: number) {
      const { expiresAt } = await ask('chat:block', { userId, seconds })
      return expiresAt
    },
    async unblock(userId: string) {
      await ask('chat:unblock', { userId })
    },
    /** What can still be undone. */
    list: () => ask('chat:moderation', {})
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

  function drop(messageId: string) {
    messages.value = messages.value.filter(({ id }) => id !== messageId)
  }

  socket.on('connect', join)
  listen('chat.message.sent', message => addChatMessage(messages.value, message))
  listen('chat.message.edited', ({ id, body, updatedAt }) => {
    const message = messages.value.find(message => message.id === id)
    if (message) Object.assign(message, { body, updatedAt })
  })
  listen('chat.message.deleted', ({ id }) => drop(id))
  listen('chat.message.restored', message => insertChatMessage(messages.value, message))
  listen('chat.reactions.changed', ({ likes, dislikes }) => Object.assign(reactions.value, { likes, dislikes }))
  listen('chat.permissions.changed', changed => {
    if (status.value === 'joined') permissions.value = changed
    else newerPermissions = changed
  })
  // The whole room hears about every block.
  listen('chat.block.placed', ({ userId, expiresAt }) => {
    if (userId === user.value?.id) setBlockedUntil(expiresAt)
  })
  listen('chat.block.lifted', ({ userId }) => {
    if (userId === user.value?.id) setBlockedUntil(null)
  })
  listen('stream.changed', stream => onChanged?.(stream))
  listen('stream.ended', () => onEnded?.())

  return { messages, status, permissions, blockedUntil, reactions, join, send, remove, react, moderation }
}
