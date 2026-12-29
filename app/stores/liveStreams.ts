/** Everything that is live. The default layout keeps it up to date. */
export const useLiveStreamsStore = defineStore('live-streams', () => {
  const streams = useStreamsApi()
  const items = ref<LiveStream[]>([])
  const failed = ref(false)

  /** After a failure the old list stays. */
  async function load() {
    try {
      items.value = await streams.list()
      failed.value = false
    } catch {
      failed.value = true
    }
  }

  return { items, failed, load }
})
