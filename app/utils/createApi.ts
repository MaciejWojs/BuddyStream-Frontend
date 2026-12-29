import type { z } from 'zod'

/** `send` is `$fetch`. `read` also checks the answer, so its type can be trusted. */
export function createApi(send: typeof $fetch) {
  async function read<Schema extends z.ZodType>(
    path: string,
    schema: Schema,
    options?: Parameters<typeof $fetch<unknown>>[1]
  ) {
    const response = await send<unknown>(path, options)
    return parseResponse(schema, response)
  }

  return { read, send }
}
