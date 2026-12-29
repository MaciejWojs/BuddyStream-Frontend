import { z } from 'zod'

/** `response` has the type from OpenAPI, so the type check compares it with the schema too. */
export function parseResponse<Schema extends z.ZodType>(schema: Schema, response: z.input<Schema>) {
  const result = schema.safeParse(response)
  if (result.success) return result.data

  // The user only sees that something could not be loaded.
  console.error(`Unexpected answer of the backend\n${z.prettifyError(result.error)}`)
  throw result.error
}
