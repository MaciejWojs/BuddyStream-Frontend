import { z } from 'zod'

export const STREAM_TEXT_LIMIT = 255
export const CHAT_MESSAGE_LIMIT = 500

/** Mirrors the backend rules. */
export const streamSchema = z.compile(
  z.object({
    title: z
      .string()
      .trim()
      .min(1, translated('titleRequired'))
      .max(STREAM_TEXT_LIMIT, translated('titleLong', { limit: STREAM_TEXT_LIMIT })),
    description: z
      .string()
      .trim()
      .min(1, translated('descriptionRequired'))
      .max(STREAM_TEXT_LIMIT, translated('descriptionLong', { limit: STREAM_TEXT_LIMIT }))
  })
)

export const chatMessageSchema = z.compile(
  z.object({
    body: z
      .string()
      .trim()
      .min(1, translated('messageRequired'))
      .max(CHAT_MESSAGE_LIMIT, translated('messageLong', { limit: CHAT_MESSAGE_LIMIT }))
  })
)

export type StreamBody = z.output<typeof streamSchema>
