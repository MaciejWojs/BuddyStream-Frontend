import { channels, moderators } from '~/mocks/data'

/** Moderators of the chat of the signed-in user. MOCK, the backend has no such endpoints yet. */
export function useModerators() {
  const items = useState<UserSummary[]>('moderators', () => structuredClone(moderators))

  /** Returns false if there is no such user. */
  async function add(username: string) {
    const user = channels.find(({ owner }) => owner.username === username)?.owner
    if (user && !items.value.some(({ id }) => id === user.id)) items.value.push(user)
    return !!user
  }

  async function remove(id: string) {
    items.value = items.value.filter(item => item.id !== id)
  }

  return { items, add, remove }
}
