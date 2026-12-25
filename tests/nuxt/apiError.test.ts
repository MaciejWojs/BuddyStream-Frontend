import { describe, expect, it } from 'vitest'

describe('describeApiError', () => {
  const messages = { 'user.username.taken': 'Zajęta.', 422: 'Nieprawidłowe dane.' }

  it('prefers the code over the status', () => {
    const error = { status: 422, data: { code: 'user.username.taken' } }
    expect(describeApiError(error, messages)).toBe('Zajęta.')
  })

  it('uses the status when there is no text for the code', () => {
    expect(describeApiError({ status: 422 }, messages)).toBe('Nieprawidłowe dane.')
    expect(describeApiError({ status: 422, data: { code: 'other' } }, messages)).toBe('Nieprawidłowe dane.')
  })

  it('falls back when the backend did not answer', () => {
    expect(describeApiError(new Error('Failed to fetch'), messages, 'Brak połączenia.')).toBe('Brak połączenia.')
  })
})
