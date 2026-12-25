import { streams } from '~/mocks/data'

/** `GET /streams`: everything that is live, most watched first. MOCK, the backend has no such endpoint yet. */
export function useStreams() {
  return async () => streams.filter(stream => stream.status === 'live').sort((a, b) => b.viewers - a.viewers)
}
