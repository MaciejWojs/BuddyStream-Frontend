const CHECK_MS = 10_000

/** The stream that the signed-in user broadcasts right now, also when nobody else sees it yet. */
export function useOwnBroadcast() {
  const channels = useChannelsApi()
  const { isLoggedIn } = storeToRefs(useUserStore())
  // Shared with the studio, which changes it at once.
  const { data: channel } = useAsyncData('own-channel', channels.getOwn, {
    immediate: isLoggedIn.value,
    server: false
  })
  // Nothing tells the page that the stream has started or ended.
  usePolling(channel, async () => (isLoggedIn.value ? await channels.getOwn() : undefined), CHECK_MS)
  return computed(() => {
    const stream = isLoggedIn.value ? channel.value?.stream : undefined
    return stream?.status === 'live' ? stream : undefined
  })
}
