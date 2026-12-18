import { channels, recordings, streams } from '~/mocks/data'

/** `GET /search?q=`. MOCK, the backend has no such endpoint yet. */
export function useSearch() {
  return async (query: string) => {
    const matches = (...texts: string[]) =>
      texts.some(text => text.toLocaleLowerCase('pl').includes(query.trim().toLocaleLowerCase('pl')))
    return {
      channels: channels.filter(({ owner }) => matches(owner.username)),
      streams: streams.filter(({ owner, status, title }) => status === 'live' && matches(title, owner.username)),
      recordings: recordings.filter(({ owner, title }) => matches(title, owner.username))
    }
  }
}
