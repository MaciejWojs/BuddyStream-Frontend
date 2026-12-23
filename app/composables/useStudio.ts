interface Draft {
  channelId?: string
  stream?: Stream
  thumbnail?: StreamThumbnail
}

const CHECK_MS = 5000

/** The stream that the signed-in user prepares, and what the broadcasting program needs. */
export function useStudio() {
  const { user } = storeToRefs(useUserStore())
  // The backend cannot list a user's channel or stream yet, so the browser remembers what it has created.
  const draft = useLocalStorage<Draft>(`studio-${user.value?.id}`, {}, { initOnMounted: true })

  const createChannel = useCreateChannel()
  const createStream = useCreateStream()
  const changeThumbnail = useChangeStreamThumbnail()

  async function create(body: StreamBody) {
    draft.value.channelId ??= (await createChannel()).id
    draft.value.stream = await createStream(draft.value.channelId, body)
  }

  async function uploadThumbnail(image: File) {
    draft.value.thumbnail = await changeThumbnail(draft.value.stream!.id, image)
  }

  const getIngest = useChannelIngest()
  const ingest = ref<ChannelIngest>()
  const ingestFailure = ref('')

  watch(
    () => draft.value.channelId,
    async channelId => {
      if (!channelId) return
      try {
        ingest.value = await getIngest(channelId)
      } catch (error) {
        ingestFailure.value = describeApiError(
          error,
          { 'channel.video.not_configured': 'Ten kanał powstał, zanim dodaliśmy wideo, więc nie ma klucza.' },
          'Nie udało się pobrać klucza. Odśwież stronę.'
        )
      }
    },
    { immediate: true }
  )

  const getStream = useStream()
  const live = ref(false)

  async function checkStream() {
    const id = draft.value.stream?.id
    if (!id) return
    const { status } = await getStream(id)
    live.value = status === 'live'
    // Makes room for the next one.
    if (status === 'ended' || status === 'failed') draft.value = { channelId: draft.value.channelId }
  }
  useIntervalFn(checkStream, CHECK_MS)
  watch(() => draft.value.stream?.id, checkStream)

  return { draft, live, ingest, ingestFailure, create, uploadThumbnail }
}
