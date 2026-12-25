export interface ChatMessage {
  id: string
  authorId: string
  streamId: string
  body: string
  createdAt: string
  updatedAt?: string
  /** MOCK from here on: the backend sends none of these yet. */
  author?: UserSummary
  moderator?: boolean
  /** In a recording, the second it was written in. */
  at?: number
}

export interface RemovedMessage extends ChatMessage {
  deletedAt: string
  deletedBy: string
}

export interface ChatBlock {
  userId: string
  blockedBy: string
  expiresAt: string
}

export interface ChatPermissions {
  canDelete: boolean
  canRestore: boolean
  canBlock: boolean
}

interface ChatError {
  code: string
  message: string
}

type Ack<Result> = (result: Result | ChatError) => void

interface ChatJoined extends ChatPermissions {
  messages: ChatMessage[]
  blockedUntil: string | null
}

export interface ChatServerEvents {
  'chat.message.sent': (message: ChatMessage) => void
  'chat.message.edited': (message: Pick<ChatMessage, 'id' | 'body'> & { updatedAt: string }) => void
  'chat.message.deleted': (message: Pick<ChatMessage, 'id'>) => void
  'chat.message.restored': (message: ChatMessage) => void
  'chat.block.placed': (block: Pick<ChatBlock, 'userId' | 'expiresAt'>) => void
  'chat.block.lifted': (block: Pick<ChatBlock, 'userId'>) => void
  'stream.ended': (stream: { streamId: string; endedAt: string }) => void
}

// Always send these with an ack: it is the only answer to a payload that the backend rejects.
export interface ChatClientEvents {
  'chat:join': (data: { streamId: string }, ack: Ack<ChatJoined>) => void
  'chat:send': (data: { streamId: string; body: string }, ack: Ack<{ id: string }>) => void
  'chat:delete': (data: { streamId: string; messageId: string }, ack: Ack<{ id: string }>) => void
  'chat:restore': (data: { streamId: string; messageId: string }, ack: Ack<ChatMessage>) => void
  'chat:block': (data: { streamId: string; userId: string; seconds: number }, ack: Ack<{ expiresAt: string }>) => void
  'chat:unblock': (data: { streamId: string; userId: string }, ack: Ack<{ userId: string }>) => void
  'chat:moderation': (data: { streamId: string }, ack: Ack<{ messages: RemovedMessage[]; blocks: ChatBlock[] }>) => void
}
