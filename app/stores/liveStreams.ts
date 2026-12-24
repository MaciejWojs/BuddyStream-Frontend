/** Everything that is live, most watched first, from `GET /streams`. The default layout keeps it up to date. */
export const useLiveStreamsStore = defineStore('live-streams', () => {
  const api = useApi()
  const items = ref<LiveStream[]>([])

  /** After a failure the old list stays. */
  async function load() {
    items.value = await api<LiveStream[]>('/streams').catch(() => items.value)
  }

  return { items, load }
})
