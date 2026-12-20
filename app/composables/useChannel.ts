import { channels, recordings, streams } from '~/mocks/data'

export interface ChannelDetails {
  owner: UserSummary
  followers: number
  stream: StreamSummary | null
  recordings: Recording[]
}

/** `GET /channels/:username`. MOCK, the backend has no such endpoint yet. */
export function useChannel() {
  const { user } = storeToRefs(useUserStore())

  return async (username: string): Promise<ChannelDetails | null> => {
    const channel = channels.find(({ owner }) => owner.username === username)
    if (channel) {
      return {
        ...channel,
        stream: streams.find(({ owner, status }) => owner.username === username && status === 'live') ?? null,
        recordings: recordings.filter(({ owner }) => owner.username === username)
      }
    }
    // The channel of the signed-in user, who is not in the sample data.
    return user.value?.username === username ? { owner: user.value, followers: 0, stream: null, recordings: [] } : null
  }
}
