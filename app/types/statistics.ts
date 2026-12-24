export interface LiveStatistics {
  viewers: number
  /** Without the streamer. */
  chatters: number
  messagesPerMinute: number
  /** The last hour, minute by minute. */
  history: { minute: string; viewers: number; messages: number }[]
  topChatters: { user: UserSummary; messages: number }[]
}
