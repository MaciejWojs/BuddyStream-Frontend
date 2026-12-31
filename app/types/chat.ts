export interface ChatError {
  code: string
  message: string
}

/** What each command takes, besides the stream. */
export interface ChatCommands {
  'chat:join': object
  'chat:send': { id: string; body: string }
  'chat:delete': { messageId: string }
  'chat:restore': { messageId: string }
  'chat:block': { userId: string; seconds: number }
  'chat:unblock': { userId: string }
  'chat:react': { reaction: StreamReaction | null }
  'chat:moderation': object
}
