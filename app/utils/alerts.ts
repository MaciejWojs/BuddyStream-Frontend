import { z } from 'zod'

export const ALERT_MESSAGE_LIMIT = 100

export type AlertKind = Alert['kind']

/** Mirrors the backend rules. */
export const alertMessageSchema = z.compile(
  z
    .string()
    .trim()
    .min(1, translated('alertRequired'))
    .max(ALERT_MESSAGE_LIMIT, translated('alertLong', { limit: ALERT_MESSAGE_LIMIT }))
)
