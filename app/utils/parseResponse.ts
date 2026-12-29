import { z } from 'zod'

/** Returns what the schema describes, or fails when the backend has answered with something else. */
export function parseResponse<Schema extends z.ZodType>(schema: Schema, response: unknown) {
  const result = schema.safeParse(response)
  if (result.success) return result.data

  // The user only sees that something could not be loaded.
  console.error(`Unexpected answer of the backend\n${z.prettifyError(result.error)}`)
  throw result.error
}
