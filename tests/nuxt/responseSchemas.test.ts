import { expect, it } from 'vitest'
import { z } from 'zod'

import * as responseSchemas from '~/utils/responseSchemas'

it.each(Object.entries(responseSchemas))('%s can be compiled', (_name, schema) => {
  // `z.compile` says nothing when it cannot, and the slower parser stays.
  expect(() => z.compile<z.ZodType>(schema, { strict: true })).not.toThrow()
})
