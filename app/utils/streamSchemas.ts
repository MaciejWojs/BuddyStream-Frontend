import { z } from 'zod'

export const STREAM_TEXT_LIMIT = 255
export const CHAT_MESSAGE_LIMIT = 500

/** Mirrors the backend rules. */
export const streamSchema = z.compile(
  z.object({
    title: z
      .string()
      .trim()
      .min(1, 'Wpisz tytuł.')
      .max(STREAM_TEXT_LIMIT, `Tytuł może mieć najwyżej ${STREAM_TEXT_LIMIT} znaków.`),
    description: z
      .string()
      .trim()
      .min(1, 'Wpisz opis.')
      .max(STREAM_TEXT_LIMIT, `Opis może mieć najwyżej ${STREAM_TEXT_LIMIT} znaków.`)
  })
)

export const chatMessageSchema = z.compile(
  z.object({
    body: z
      .string()
      .trim()
      .min(1, 'Wpisz wiadomość.')
      .max(CHAT_MESSAGE_LIMIT, `Wiadomość może mieć najwyżej ${CHAT_MESSAGE_LIMIT} znaków.`)
  })
)

export type StreamBody = z.output<typeof streamSchema>
