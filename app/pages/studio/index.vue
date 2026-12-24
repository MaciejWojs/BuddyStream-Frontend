<template>
  <div>
    <div class="heading">
      <h1>{{ stream ? 'Twoja transmisja' : 'Przygotuj transmisję' }}</h1>
      <StatusBadge v-if="stream" :live label="Czeka na sygnał" />
      <BaseButton to="/studio/statistics" variant="secondary" icon="lucide:chart-column">Statystyki</BaseButton>
    </div>

    <div class="columns">
      <BasePanel title="Co zobaczą widzowie">
        <template v-if="stream">
          <h3>{{ stream.title }}</h3>
          <p class="description">{{ stream.description }}</p>
          <div class="picker">
            <BaseImagePicker :upload="uploadThumbnail">
              {{ stream.thumbnail_key ? 'Wgraj inną miniaturę' : 'Wgraj miniaturę' }}
            </BaseImagePicker>
            <BaseButton :to="`/streams/${stream.id}`" variant="outline" icon="lucide:message-square">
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
          v-if="stream?.thumbnail_key || !stream"
          :thumbnail-key="stream?.thumbnail_key"
          :placeholder="stream?.thumbnail_placeholder"
        />
        <BaseEmptyState
          v-if="stream"
          icon="lucide:radio"
          :title="live ? 'Jesteś na antenie' : 'Czekamy na obraz z programu nadawczego'"
          :text="
            live
              ? 'Żeby skończyć, zatrzymaj nadawanie w programie. Transmisja zamknie się po około pół minuty.'
              : 'Gdy sygnał dotrze, transmisja ruszy sama i otworzy się czat.'
          "
        >
          <BaseButton v-if="live" to="/studio/live" variant="secondary">Otwórz panel transmisji</BaseButton>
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
import { useForm } from 'vee-validate'

definePageMeta({ middleware: 'auth', compactNav: true })
useHead({ title: 'Nadawaj' })

const { stream, live, ingest, ingestFailure, create, uploadThumbnail } = await useStudio()

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: streamSchema,
  initialValues: { title: '', description: '' }
})
const failure = ref('')

const messages = {
  'stream.already_active': 'Masz już przygotowaną transmisję. Nową utworzysz, gdy tamta się skończy.'
}

const submit = handleSubmit(async body => {
  failure.value = ''
  try {
    await create(body)
  } catch (error) {
    failure.value = describeApiError(error, messages)
  }
})
</script>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.heading .button {
  margin-left: auto;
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
