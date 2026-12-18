import { notifications } from '~/mocks/data'

export interface UserNotification {
  id: string
  read: boolean
  createdAt: string
  stream: StreamSummary
}

/** `GET /notifications`. MOCK, the backend has no such endpoint yet. */
export function useNotifications() {
  const items = useState<UserNotification[]>('notifications', () => structuredClone(notifications))
  const unread = computed(() => items.value.filter(({ read }) => !read).length)

  function markAllRead() {
    for (const item of items.value) item.read = true
  }

  return { items, unread, markAllRead }
}
