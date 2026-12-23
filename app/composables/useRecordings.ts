import { recordings } from '~/mocks/data'

/** `GET /recordings`, newest first. MOCK, the backend has no such endpoint yet. */
export function useRecordings() {
  return async () => recordings
}
