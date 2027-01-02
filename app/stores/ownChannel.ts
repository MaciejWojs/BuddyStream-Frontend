/**
 * The channel of the signed-in user with the stream they prepare or broadcast, from `GET /users/me/channel`. The default
 * layout keeps it up to date, so every page says the same.
 */
export const useOwnChannelStore = defineStore('own-channel', () => {
  const channels = useChannelsApi()
  const { user } = storeToRefs(useUserStore())
  /** `undefined` until it is read, and `null` when the user has none. */
  const channel = ref<OwnChannel | null>()
  const stream = computed(() => channel.value?.stream)
  /** Also when nobody else sees it yet. */
  const live = computed(() => stream.value?.status === 'live')
  const publishing = computed(() => channel.value?.publishing ?? { streams: false, recordings: false })

  // The next user of this tab must not see it.
  watch(
    () => user.value?.id,
    () => {
      channel.value = undefined
    },
    { flush: 'sync' }
  )

  async function load() {
    const id = user.value?.id
    if (!id) return
    const saved = await channels.getOwn()
    // Somebody else may have signed in meanwhile.
    if (user.value?.id === id) channel.value = saved
  }

  return { channel, stream, live, publishing, load }
})
