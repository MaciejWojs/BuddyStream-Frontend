import { z } from 'zod'

export const ALERT_MESSAGE_LIMIT = 200

export const alertTitles = {
  follow: 'Nowy obserwujący',
  moderator: 'Nowy moderator',
  ban: 'Blokada na czacie'
}

export type AlertKind = keyof typeof alertTitles

/** Mirrors the backend rules. */
export const alertMessageSchema = z.compile(
  z
    .string()
    .trim()
    .min(1, 'Wpisz treść alertu.')
    .max(ALERT_MESSAGE_LIMIT, `Treść może mieć najwyżej ${ALERT_MESSAGE_LIMIT} znaków.`)
)
