export interface ChatMessage {
  id: string
  author: UserSummary
  authorId: string
  streamId: string
  body: string
  createdAt: string
  updatedAt?: string
  /** MOCK from here on: the backend sends none of these yet. */
  moderator?: boolean
  /** In a recording, the second it was written in. */
  at?: number
}

export interface RemovedMessage extends ChatMessage {
  deletedAt: string
  deletedBy: string
}

/** The socket does not say when it was placed. */
export type PlacedBlock = Omit<ChatBlock, 'createdAt'> & { user: UserSummary }

export interface ChatPermissions {
  canDelete: boolean
  canRestore: boolean
  canBlock: boolean
}

export type StreamReaction = 'like' | 'dislike'

export interface StreamReactions {
  likes: number
  dislikes: number
  own: StreamReaction | null
}

export interface ChatError {
  code: string
  message: string
}

interface ChatJoined extends ChatPermissions {
  messages: ChatMessage[]
  reactions: StreamReactions
  blockedUntil: string | null
}

/** What the owner can change while people are watching. */
export type StreamAppearance = Pick<StreamDetails, 'title' | 'description' | 'thumbnail_key' | 'thumbnail_placeholder'>

export interface ChatServerEvents {
  'chat.message.sent': (message: ChatMessage) => void
  'chat.message.edited': (message: Pick<ChatMessage, 'id' | 'body'> & { updatedAt: string }) => void
  'chat.message.deleted': (message: Pick<ChatMessage, 'id'>) => void
  'chat.message.restored': (message: ChatMessage) => void
  'chat.block.placed': (block: Pick<PlacedBlock, 'userId' | 'expiresAt'>) => void
  'chat.block.lifted': (block: Pick<PlacedBlock, 'userId'>) => void
  /** Only to the user whose roles have changed. */
  'chat.permissions.changed': (permissions: ChatPermissions) => void
  'chat.reactions.changed': (counts: Omit<StreamReactions, 'own'>) => void
  'stream.changed': (stream: StreamAppearance & { streamId: string }) => void
  'stream.ended': (stream: { streamId: string; endedAt: string }) => void
}

/** What each command takes, besides the stream, and what it answers. */
export interface ChatCommands {
  'chat:join': [data: object, result: ChatJoined]
  'chat:send': [data: { id: string; body: string }, result: { id: string }]
  'chat:delete': [data: { messageId: string }, result: { id: string }]
  'chat:restore': [data: { messageId: string }, result: ChatMessage]
  'chat:block': [data: { userId: string; seconds: number }, result: { expiresAt: string }]
  'chat:unblock': [data: { userId: string }, result: { userId: string }]
  'chat:react': [data: { reaction: StreamReaction | null }, result: StreamReactions]
  'chat:moderation': [data: object, result: { messages: RemovedMessage[]; blocks: PlacedBlock[] }]
}
