export function useChannelsApi() {
  const api = useApi()
  const { read, send } = useSessionApi()

  return {
    get: (username: string) => api.read(`/channels/${encodeURIComponent(username)}`, channelPageSchema),
    /** `null` before the user creates one. */
    getOwn: () => read('/users/me/channel', ownChannelSchema),
    /** A user can have one channel. */
    create: () => read('/channels', createdChannelSchema, { method: 'POST' }),
    changePublishing: (body: Publishing) => send('/users/me/channel/publishing', { method: 'PUT', body }),
    /** What the broadcasting program needs. Only for the owner. */
    getIngest: (id: string) => read(`/channels/${id}/ingest`, channelIngestSchema),
    /** A channel can have one stream that has not ended. */
    createStream: (id: string, body: StreamBody) => send(`/channels/${id}/streams`, { method: 'POST', body })
  }
}
