import { z } from 'zod'

const messageSchema = z.object({
  id: z.string(),
  author: userSummarySchema,
  authorId: z.string(),
  streamId: z.string(),
  body: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().optional()
})

const removedMessageSchema = messageSchema.extend({ deletedAt: z.string(), deletedBy: z.string() })

const placedBlockSchema = z.object({
  userId: z.string(),
  user: userSummarySchema,
  blockedBy: z.string(),
  expiresAt: z.string()
})

const chatPermissionsSchema = z.object({ canDelete: z.boolean(), canRestore: z.boolean(), canBlock: z.boolean() })

const streamReactionSchema = z.enum(['like', 'dislike'])

const reactionsSchema = z.object({
  likes: z.number(),
  dislikes: z.number(),
  own: streamReactionSchema.nullable()
})

/** What the owner can change while people are watching. */
const appearanceSchema = z.object({
  title: z.string(),
  description: z.string(),
  thumbnail_key: z.string().nullable(),
  thumbnail_placeholder: z.string().nullable()
})

const nothingUsed = z.compile(z.object({}))

/** What the backend answers to each command. */
export const chatAnswers = {
  'chat:join': z.compile(
    chatPermissionsSchema.extend({
      messages: messageSchema.array(),
      reactions: reactionsSchema,
      blockedUntil: z.string().nullable()
    })
  ),
  'chat:send': z.compile(z.object({ id: z.string() })),
  'chat:delete': nothingUsed,
  'chat:restore': z.compile(messageSchema),
  'chat:block': z.compile(z.object({ expiresAt: z.string() })),
  'chat:unblock': nothingUsed,
  'chat:react': z.compile(reactionsSchema),
  'chat:moderation': z.compile(z.object({ messages: removedMessageSchema.array(), blocks: placedBlockSchema.array() }))
}

export const chatEvents = {
  'chat.message.sent': z.compile(messageSchema),
  'chat.message.edited': z.compile(z.object({ id: z.string(), body: z.string(), updatedAt: z.string() })),
  'chat.message.deleted': z.compile(z.object({ id: z.string() })),
  'chat.message.restored': z.compile(messageSchema),
  'chat.block.placed': z.compile(z.object({ userId: z.string(), expiresAt: z.string() })),
  'chat.block.lifted': z.compile(z.object({ userId: z.string() })),
  /** Only to the user whose roles have changed. */
  'chat.permissions.changed': z.compile(chatPermissionsSchema),
  'chat.reactions.changed': z.compile(z.object({ likes: z.number(), dislikes: z.number() })),
  'stream.changed': z.compile(appearanceSchema),
  'stream.ended': nothingUsed
}

export type ChatMessage = z.output<typeof messageSchema>
export type RemovedMessage = z.output<typeof removedMessageSchema>
export type PlacedBlock = z.output<typeof placedBlockSchema>
export type ChatPermissions = z.output<typeof chatPermissionsSchema>
export type StreamReaction = z.output<typeof streamReactionSchema>
export type StreamReactions = z.output<typeof reactionsSchema>
export type StreamAppearance = z.output<typeof appearanceSchema>
export type ChatAnswer<Name extends keyof typeof chatAnswers> = z.output<(typeof chatAnswers)[Name]>
export type ChatEvent<Name extends keyof typeof chatEvents> = z.output<(typeof chatEvents)[Name]>
