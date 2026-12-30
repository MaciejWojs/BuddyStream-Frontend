const CHECK_MS = 5000

/** The channel of the signed-in user with the stream they prepare, and what the broadcasting program needs. */
export async function useStudio() {
  const channels = useChannelsApi()
  const streams = useStreamsApi()
  const uploadImage = useImageUpload()
  const own = useAsyncData('own-channel', channels.getOwn)
  const { data: channel, error } = own
  const stream = computed(() => channel.value?.stream)
  const live = computed(() => stream.value?.status === 'live')
  // Nothing tells the page that the stream has started or ended.
  usePolling(channel, channels.getOwn, CHECK_MS)

  /** Creates the stream, or changes the one that is there. */
  async function save(body: StreamBody) {
    if (stream.value) {
      await streams.change(stream.value.id, body)
    } else {
      const { id } = channel.value ?? (await channels.create())
      await channels.createStream(id, body)
    }
    channel.value = await channels.getOwn()
  }

  async function uploadThumbnail(image: File) {
    await uploadImage({ kind: 'thumbnail' }, () => streams.changeThumbnail(stream.value!.id, image))
    channel.value = await channels.getOwn()
  }

  async function end() {
    await streams.end(stream.value!.id)
    channel.value = await channels.getOwn()
  }

  const ingest = ref<ChannelIngest>()
  const ingestFailure = ref('')

  async function loadIngest(channelId?: string) {
    if (!channelId) return
    try {
      ingest.value = await channels.getIngest(channelId)
    } catch (error) {
      // The old key may no longer work.
      ingest.value = undefined
      ingestFailure.value = describeApiError(
        error,
        { 'channel.video.not_configured': 'Ten kanał nie ma jeszcze wideo, więc nie ma też klucza.' },
        'Nie udało się pobrać klucza. Odśwież stronę.'
      )
    }
  }
  // Only in the browser, so that the key is never a part of the page.
  // An administrator who ends the stream replaces the key too.
  if (import.meta.client) {
    watchImmediate([() => channel.value?.id, () => stream.value?.id], ([channelId]) => loadIngest(channelId))
  }

  await own
  // Otherwise it would look as if there were no channel yet.
  if (error.value) throw createError({ status: 500, message: 'Nie udało się pobrać kanału', fatal: true })
  return { stream, live, ingest, ingestFailure, save, uploadThumbnail, end }
}
