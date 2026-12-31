/** What the signed-in user has chosen to publish at once, from their channel. */
export function usePublishing() {
  const channels = useChannelsApi()
  const { data: channel, error, pending } = useAsyncData('own-channel', channels.getOwn)
  const publishing = computed(() => channel.value?.publishing ?? { streams: false, recordings: false })

  async function change(body: Publishing) {
    // The settings belong to the channel, and the user may not have one yet.
    if (!channel.value) await channels.create()
    await channels.changePublishing(body)
    channel.value = await channels.getOwn()
  }

  return { publishing, error, pending, change }
}
