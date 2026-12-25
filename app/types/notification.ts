export interface UserNotification {
  id: string
  read: boolean
  createdAt: string
  stream: Pick<LiveStream, 'id' | 'title' | 'owner'>
}

/** Data of the `stream_started` event. */
export interface StreamStarted {
  streamId: string
  title: string
  startedAt: string
  owner: UserSummary
}
