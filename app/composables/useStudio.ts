/** Changes the stream of the signed-in user, and reads what the broadcasting program needs. */
export async function useStudio() {
  const channels = useChannelsApi()
  const streams = useStreamsApi()
  const uploadImage = useImageUpload()
  const store = useOwnChannelStore()
  const { channel, stream, live, publishing } = storeToRefs(store)
  const own = useAsyncData('own-channel', () => store.load().then(() => true))

  /** Creates the stream, or changes the one that is there. */
  async function save(body: StreamBody) {
    if (stream.value) {
      await streams.change(stream.value.id, body)
    } else {
      const { id } = channel.value ?? (await channels.create())
      await channels.createStream(id, body)
    }
    await store.load()
    if (!chosenThumbnail.value) return
    try {
      await uploadThumbnail(chosenThumbnail.value)
    } catch {
      show(translate('image.unreadable'))
    }
  }

  /** Waits here until there is a stream to send it to. */
  const chosenThumbnail = shallowRef<File>()

  async function uploadThumbnail(image: File) {
    if (!stream.value) {
      chosenThumbnail.value = image
      return
    }
    // A picture that cannot be read would fail every time.
    chosenThumbnail.value = undefined
    await uploadImage({ kind: 'thumbnail' }, () => streams.changeThumbnail(stream.value!.id, image))
    await store.load()
  }

  async function publish() {
    await streams.publish(stream.value!.id)
    await store.load()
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
        { 'channel.video.not_configured': translate('studio.noVideo') },
        translate('studio.keyFailed')
      )
    }
  }
  // Only in the browser, so that the key is never a part of the page.
  if (import.meta.client) {
    watchImmediate([() => channel.value?.id, () => channel.value?.updatedAt], ([channelId]) => loadIngest(channelId))
  }

  const { show } = useSnackbar()
  watch(stream, (now, before) => {
    if (!now && before?.privateUntil && new Date(before.privateUntil) <= new Date()) show(translate('studio.expired'))
  })

  const { error } = await own
  // Otherwise it would look as if there were no channel yet.
  if (error.value) throw createError({ status: 500, message: translate('channel.failed'), fatal: true })
  return {
    stream,
    live,
    publishing,
    chosenThumbnail,
    ingest,
    ingestFailure,
    save,
    uploadThumbnail,
    publish
  }
}
