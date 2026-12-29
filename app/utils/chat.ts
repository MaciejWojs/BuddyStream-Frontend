/** The backend itself sends only the last 50 to somebody who joins. */
const MESSAGES_KEPT = 200

/** Adds a new message and lets go of the oldest, because a stream can last for hours. */
export function addChatMessage(messages: ChatMessage[], message: ChatMessage) {
  if (messages.some(({ id }) => id === message.id)) return
  messages.push(message)
  if (messages.length > MESSAGES_KEPT) messages.shift()
}

/** Puts a restored message back where it was. Messages are ordered by time. */
export function insertChatMessage(messages: ChatMessage[], message: ChatMessage) {
  if (messages.some(({ id }) => id === message.id)) return
  const next = messages.findIndex(({ createdAt }) => createdAt > message.createdAt)
  messages.splice(next === -1 ? messages.length : next, 0, message)
}

const chatErrors: Record<string, string> = {
  'chat.rate_limited': 'Za szybko. Odczekaj chwilę i spróbuj ponownie.',
  'chat.user.blocked': 'Moderator zablokował ci pisanie na tym czacie.',
  'chat.block.protected': 'Tej osoby nie możesz zablokować.',
  'chat.message.deleted_by_author': 'Autor sam usunął tę wiadomość, więc nie da się jej przywrócić.',
  'permission.denied': 'Nie masz do tego uprawnień.'
}

export function describeChatError(error: unknown) {
  return chatErrors[(error as { code?: string }).code ?? ''] ?? 'Nie udało się. Spróbuj ponownie.'
}

/** `21:10`, or `20 gru, 21:10` on another day. */
export function formatBlockEnd(expiresAt: string) {
  const end = new Date(expiresAt)
  const day = end.toDateString() === new Date().toDateString() ? {} : ({ day: 'numeric', month: 'short' } as const)
  return end.toLocaleString('pl', { ...day, hour: '2-digit', minute: '2-digit' })
}
