<template>
  <div v-if="user">
    <div class="heading">
      <h1>{{ draft.stream ? 'Twoja transmisja' : 'Przygotuj transmisję' }}</h1>
      <StatusBadge v-if="draft.stream" :live label="Czeka na sygnał" />
    </div>

    <div class="columns">
      <BasePanel title="Co zobaczą widzowie">
        <template v-if="draft.stream">
          <h3>{{ draft.stream.title }}</h3>
          <p class="description">{{ draft.stream.description }}</p>
          <div class="picker">
            <BaseImagePicker :upload="uploadThumbnail">
              {{ draft.thumbnail ? 'Wgraj inną miniaturę' : 'Wgraj miniaturę' }}
            </BaseImagePicker>
            <BaseButton :to="`/streams/${draft.stream.id}`" variant="outline" icon="lucide:message-square">
              Otwórz stronę transmisji
            </BaseButton>
          </div>
        </template>

        <form v-else novalidate @submit.prevent="submit">
          <BaseField name="title" label="Tytuł" autocomplete="off" :limit="STREAM_TEXT_LIMIT" />
          <BaseField name="description" label="Opis" multiline :limit="STREAM_TEXT_LIMIT" />
          <p class="failure" role="alert">{{ failure }}</p>
          <BaseButton type="submit" :pending="isSubmitting">Utwórz transmisję</BaseButton>
        </form>
      </BasePanel>

      <div class="column">
        <StreamThumbnail
          v-if="draft.thumbnail || !draft.stream"
          :thumbnail-key="draft.thumbnail?.thumbnail_key"
          :placeholder="draft.thumbnail?.thumbnail_placeholder"
        />
        <BaseEmptyState
          v-if="draft.stream"
          icon="lucide:radio"
          :title="live ? 'Jesteś na antenie' : 'Czekamy na obraz z programu nadawczego'"
          :text="
            live
              ? 'Żeby skończyć, zatrzymaj nadawanie w programie. Transmisja zamknie się po około pół minuty.'
              : 'Gdy sygnał dotrze, transmisja ruszy sama i otworzy się czat.'
          "
        >
          <BaseButton v-if="live" :to="`/streams/${draft.stream.id}`" variant="secondary">Zobacz transmisję</BaseButton>
        </BaseEmptyState>
        <BasePanel title="Połącz program nadawczy">
          <div v-if="ingest" class="fields">
            <BaseCopyField label="Adres serwera" :value="ingest.server" />
            <BaseCopyField label="Klucz transmisji" :value="ingest.streamKey" secret />
            <p class="description">Nie pokazuj klucza na wizji. Kto go zna, może nadawać na twoim kanale.</p>
          </div>
          <p v-else class="description">
            {{ ingestFailure || 'Adres i klucz pojawią się tu, gdy utworzysz transmisję.' }}
          </p>
        </BasePanel>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FetchError } from 'ofetch'
import { useForm } from 'vee-validate'

definePageMeta({ middleware: 'auth', compactNav: true })
useHead({ title: 'Nadawaj' })

const { user } = storeToRefs(useUserStore())

// The backend cannot list a user's channel or stream yet, so the browser remembers what it has created.
const draft = useLocalStorage<{ channelId?: string; stream?: Stream; thumbnail?: StreamThumbnail }>(
  `studio-${user.value?.id}`,
  {},
  { initOnMounted: true }
)

const createChannel = useCreateChannel()
const createStream = useCreateStream()
const changeThumbnail = useChangeStreamThumbnail()

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: streamSchema,
  initialValues: { title: '', description: '' }
})
const failure = ref('')

const messages: Record<string, string> = {
  'channel.already_exists':
    'Twój kanał powstał w innej przeglądarce. Na razie tylko w niej możesz przygotować transmisję.',
  'stream.already_active': 'Masz już przygotowaną transmisję. Nową utworzysz, gdy tamta się skończy.'
}

const submit = handleSubmit(async body => {
  failure.value = ''
  try {
    draft.value.channelId ??= (await createChannel()).id
    draft.value.stream = await createStream(draft.value.channelId, body)
  } catch (error) {
    failure.value = messages[(error as FetchError).data?.code] ?? 'Coś poszło nie tak. Spróbuj ponownie za chwilę.'
  }
})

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
      ingestFailure.value =
        (error as FetchError).data?.code === 'channel.video.not_configured'
          ? 'Ten kanał powstał, zanim dodaliśmy wideo, więc nie ma klucza.'
          : 'Nie udało się pobrać klucza. Odśwież stronę.'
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
useIntervalFn(checkStream, 5000)
watch(() => draft.value.stream?.id, checkStream)

async function uploadThumbnail(image: File) {
  draft.value.thumbnail = await changeThumbnail(draft.value.stream!.id, image)
}
</script>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1.5rem;
}

.column,
.fields {
  display: grid;
  gap: 1.5rem;
}

form {
  display: grid;
  justify-items: start;
  gap: 0.5rem;
}

form > .field {
  width: 100%;
}

h3 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
  overflow-wrap: anywhere;
}

.description {
  color: var(--color-text-muted);
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.picker {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.failure {
  color: var(--color-error-text);
  font-size: 0.875rem;
}

@media (width < 48rem) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
