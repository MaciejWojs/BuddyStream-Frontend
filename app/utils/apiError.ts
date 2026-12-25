import type { FetchError } from 'ofetch'

/** The backend gives a code only to the errors of its domain. Without an answer there is no status either. */
export function readApiError(error: unknown) {
  const { data, status } = error as FetchError<{ code?: string } | undefined>
  return { code: data?.code, status }
}

/** Text for the user. `messages` are listed by the code or the status of the error. */
export function describeApiError(
  error: unknown,
  messages: Record<string, string>,
  fallback = 'Coś poszło nie tak. Spróbuj ponownie za chwilę.'
) {
  const { code, status } = readApiError(error)
  return messages[code ?? ''] ?? messages[status ?? ''] ?? fallback
}
