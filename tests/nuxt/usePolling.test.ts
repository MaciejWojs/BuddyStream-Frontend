import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

it('reads the data again and keeps it when the backend does not answer', async () => {
  const data = ref('first')
  const read = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('offline')).mockResolvedValue('second')
  const scope = effectScope()
  scope.run(() => usePolling(data, read, 1000))

  await vi.advanceTimersByTimeAsync(1000)
  expect(data.value).toBe('first')
  await vi.advanceTimersByTimeAsync(1000)
  expect(data.value).toBe('second')

  scope.stop()
  await vi.advanceTimersByTimeAsync(5000)
  expect(read).toHaveBeenCalledTimes(2)
})

it('reads the data at once when a stream changes or the user comes back to the tab', async () => {
  const visibility = vi.spyOn(document, 'visibilityState', 'get')
  const read = vi.fn<() => Promise<string>>().mockResolvedValue('new')
  const scope = effectScope()
  scope.run(() => usePolling(ref('old'), read, 60_000))

  useStreamChanges().emit()
  expect(read).toHaveBeenCalledTimes(1)

  for (const state of ['hidden', 'visible'] as const) {
    visibility.mockReturnValue(state)
    document.dispatchEvent(new Event('visibilitychange'))
    await nextTick()
  }
  expect(read).toHaveBeenCalledTimes(2)

  scope.stop()
  useStreamChanges().emit()
  expect(read).toHaveBeenCalledTimes(2)
  visibility.mockRestore()
})
