/** Everything that is live, most watched first, from `GET /streams`. The default layout keeps it up to date. */
export const useLiveStreamsStore = defineStore('live-streams', () => {
  const api = useApi()
  const items = ref<LiveStream[]>([])
  const failed = ref(false)

  /** After a failure the old list stays. */
  async function load() {
    try {
      items.value = await api<LiveStream[]>('/streams')
      failed.value = false
    } catch {
      failed.value = true
    }
  }

  return { items, failed, load }
})
