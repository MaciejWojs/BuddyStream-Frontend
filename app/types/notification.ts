export interface UserNotification {
  id: string
  read: boolean
  createdAt: string
  stream: Pick<LiveStream, 'id' | 'title' | 'owner'>
}
