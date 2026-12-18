import { chatMessages, chatReplies } from '~/mocks/data'

/** Stands in for `useChat` on sample streams, which the backend does not know. Somebody writes every few seconds. */
export function useMockChat(stream: StreamSummary): ReturnType<typeof useChat> {
  const { user } = storeToRefs(useUserStore())
  const messages = ref<ChatMessage[]>([])
  const status = ref<'connecting' | 'joined' | 'not_live' | 'not_found' | 'failed'>('connecting')

  async function join() {
    messages.value = structuredClone(chatMessages)
    status.value = 'joined'
  }

  async function send(body: string) {
    add({ author: user.value!, body })
  }

  async function remove(messageId: string) {
    messages.value = messages.value.filter(({ id }) => id !== messageId)
  }

  function add({ author, body }: { author: UserSummary, body: string }) {
    messages.value.push({
      id: crypto.randomUUID(), authorId: author.id, author, streamId: stream.id, body, createdAt: new Date().toISOString()
    })
  }

  let next = 0
  const { pause } = useIntervalFn(() => add(chatReplies[next++ % chatReplies.length]!), 6000)
  if (stream.status !== 'live') pause()
  onMounted(join)

  return { messages, status, join, send, remove }
}
