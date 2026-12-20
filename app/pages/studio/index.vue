<template>
  <div v-if="user">
    <div class="heading">
      <h1>{{ draft.stream ? 'Twoja transmisja' : 'Przygotuj transmisję' }}</h1>
      <StatusBadge v-if="draft.stream" label="Czeka na sygnał" />
    </div>

    <div class="columns">
      <AppPanel title="Co zobaczą widzowie">
        <template v-if="draft.stream">
          <h3>{{ draft.stream.title }}</h3>
          <p class="description">{{ draft.stream.description }}</p>
          <div class="picker">
            <ImagePicker :upload="uploadThumbnail">
              {{ draft.thumbnail ? 'Wgraj inną miniaturę' : 'Wgraj miniaturę' }}
            </ImagePicker>
            <AppButton :to="`/streams/${draft.stream.id}`" variant="outline" icon="lucide:message-square">
              Otwórz stronę transmisji
            </AppButton>
          </div>
        </template>

        <form v-else novalidate @submit.prevent="submit">
          <FormField name="title" label="Tytuł" autocomplete="off" :limit="STREAM_TEXT_LIMIT" />
          <FormField name="description" label="Opis" multiline :limit="STREAM_TEXT_LIMIT" />
          <p class="failure" role="alert">{{ failure }}</p>
          <AppButton type="submit" :pending="isSubmitting">Utwórz transmisję</AppButton>
        </form>
      </AppPanel>

      <div class="column">
        <StreamThumbnail
          v-if="draft.thumbnail || !draft.stream"
          :thumbnail-key="draft.thumbnail?.thumbnail_key"
          :placeholder="draft.thumbnail?.thumbnail_placeholder"
        />
        <EmptyState
          v-if="draft.stream"
          icon="lucide:radio"
          title="Czekamy na obraz z programu nadawczego"
          text="Gdy sygnał dotrze, transmisja ruszy sama i otworzy się czat."
        >
          <AppButton to="/studio/live" variant="secondary">Zobacz panel na żywo</AppButton>
        </EmptyState>
        <!-- MOCK: the backend does not give out the address and the key yet. -->
        <AppPanel title="Połącz program nadawczy">
          <div class="fields">
            <CopyField label="Adres serwera" value="rtmps://ingest.buddystream.example/app" />
            <CopyField label="Klucz transmisji" value="przykladowy-klucz-transmisji" secret />
            <p class="description">Nie pokazuj klucza na wizji. Kto go zna, może nadawać na twoim kanale.</p>
          </div>
        </AppPanel>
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
const draft = useLocalStorage<{ channelId?: string, stream?: Stream, thumbnail?: StreamThumbnail }>(
  `studio-${user.value?.id}`, {}, { initOnMounted: true }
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
  'channel.already_exists': 'Twój kanał powstał w innej przeglądarce. Na razie tylko w niej możesz przygotować transmisję.',
  'stream.already_active': 'Masz już przygotowaną transmisję. Nową utworzysz, gdy tamta się skończy.'
}

const submit = handleSubmit(async (body) => {
  failure.value = ''
  try {
    draft.value.channelId ??= (await createChannel()).id
    draft.value.stream = await createStream(draft.value.channelId, body)
  } catch (error) {
    failure.value = messages[(error as FetchError).data?.code] ?? 'Coś poszło nie tak. Spróbuj ponownie za chwilę.'
  }
})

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
