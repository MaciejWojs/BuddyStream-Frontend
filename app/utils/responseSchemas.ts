import { z } from 'zod'

/** What the frontend needs from the answers of the backend. Rules for what a user types are in the schemas of the forms. */
export const permissionsSchema = z.array(z.string())

export const channelIngestSchema = z.object({ server: z.string(), streamKey: z.string() })
