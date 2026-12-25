/** `GET /channels/:username`. MOCK, the backend has no such endpoint yet. */
export function useChannel() {
  const api = useSampleApi()
  const { user } = storeToRefs(useUserStore())

  return async (username: string) => {
    const channel = await api<ChannelDetails | null>(`/channels/${username}`)
    if (channel || user.value?.username !== username) return channel
    // The signed-in user is not in the sample data.
    return { owner: user.value, followers: 0, stream: null, recordings: [] }
  }
}
