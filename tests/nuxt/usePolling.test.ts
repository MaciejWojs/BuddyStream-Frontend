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
