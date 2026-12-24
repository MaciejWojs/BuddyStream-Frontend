/** The stream that the signed-in user broadcasts in the sample data. */
export const SAMPLE_OWN_STREAM = 'wlasna'

/** Stands in for `useChat` on sample streams, which the backend does not know. Somebody writes every few seconds. */
export function useMockChat(streamId: string, live = true): ReturnType<typeof useChat> {
  const { user } = storeToRefs(useUserStore())
  const messages = ref<ChatMessage[]>([])
  const status = ref<'connecting' | 'joined' | 'not_live' | 'not_found' | 'failed'>('connecting')

  // The signed-in user moderates only their own stream.
  const own = streamId === SAMPLE_OWN_STREAM
  const permissions = ref<ChatPermissions>({ canDelete: own, canRestore: own, canBlock: own })
  const blockedUntil = ref<string | null>(null)
  const reactions = ref<StreamReactions>({ likes: 214, dislikes: 6, own: null })
  const removed = ref<RemovedMessage[]>([])
  const blocks = ref<PlacedBlock[]>([])

  async function join() {
    const { chatMessages } = await import('~/mocks/data')
    messages.value = structuredClone(chatMessages)
    status.value = 'joined'
  }

  async function send(body: string) {
    add({ author: user.value!, body })
  }

  async function remove(messageId: string) {
    const message = messages.value.find(({ id }) => id === messageId)
    if (!message) return
    messages.value = messages.value.filter(({ id }) => id !== messageId)
    removed.value.unshift({ ...message, deletedAt: new Date().toISOString(), deletedBy: user.value!.id })
  }

  async function react(reaction: StreamReaction | null) {
    const { likes, dislikes, own } = reactions.value
    reactions.value = {
      likes: likes - Number(own === 'like') + Number(reaction === 'like'),
      dislikes: dislikes - Number(own === 'dislike') + Number(reaction === 'dislike'),
      own: reaction
    }
  }

  /** The people of the chat are only in its messages. */
  const findAuthor = (userId: string) =>
    [...messages.value, ...removed.value].find(({ authorId }) => authorId === userId)!.author

  const moderation = {
    async restore(messageId: string) {
      insertChatMessage(
        messages.value,
        removed.value.find(({ id }) => id === messageId)!
      )
      removed.value = removed.value.filter(({ id }) => id !== messageId)
    },
    async block(userId: string, seconds: number) {
      const expiresAt = new Date(Date.now() + seconds * 1000).toISOString()
      await moderation.unblock(userId)
      blocks.value.push({ user: findAuthor(userId), userId, blockedBy: user.value!.id, expiresAt })
      return expiresAt
    },
    async unblock(userId: string) {
      blocks.value = blocks.value.filter(block => block.userId !== userId)
    },
    async list() {
      return { messages: [...removed.value], blocks: [...blocks.value] }
    }
  }

  function add({ author, body }: { author: UserSummary; body: string }) {
    if (blocks.value.some(({ userId }) => userId === author.id)) return
    addChatMessage(messages.value, {
      id: crypto.randomUUID(),
      authorId: author.id,
      author,
      streamId,
      body,
      createdAt: new Date().toISOString()
    })
  }

  let next = 0
  const { pause } = useIntervalFn(async () => {
    const { chatReplies } = await import('~/mocks/data')
    add(chatReplies[next++ % chatReplies.length]!)
  }, 6000)
  if (!live) pause()
  onMounted(join)

  return { messages, status, permissions, blockedUntil, reactions, join, send, remove, react, moderation }
}
