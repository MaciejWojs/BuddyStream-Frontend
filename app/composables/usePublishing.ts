/** What the signed-in user has chosen to publish at once, from their channel. */
export function usePublishing() {
  const channels = useChannelsApi()
  const store = useOwnChannelStore()
  const { channel, publishing } = storeToRefs(store)
  const { error, pending } = useAsyncData('own-channel', () => store.load().then(() => true))

  async function change(body: Publishing) {
    // The settings belong to the channel, and the user may not have one yet.
    if (!channel.value) await channels.create()
    await channels.changePublishing(body)
    await store.load()
  }

  return { publishing, error, pending, change }
}
