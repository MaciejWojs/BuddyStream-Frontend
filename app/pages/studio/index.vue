<template>
  <div>
    <div class="heading">
      <h1>{{ stream ? 'Twoja transmisja' : 'Przygotuj transmisję' }}</h1>
      <StatusBadge v-if="stream" :live label="Czeka na sygnał" />
      <div class="links">
        <BaseButton to="/studio/alerts" variant="secondary" icon="lucide:bell-ring">Alerty w OBS</BaseButton>
        <BaseButton to="/studio/statistics" variant="secondary" icon="lucide:chart-column">Statystyki</BaseButton>
      </div>
    </div>

    <div class="columns">
      <BasePanel title="Co zobaczą widzowie">
        <StreamForm :stream :save />
        <div v-if="stream" class="picker">
          <BaseImagePicker :upload="uploadThumbnail">
            {{ stream.thumbnail_key ? 'Wgraj inną miniaturę' : 'Wgraj miniaturę' }}
          </BaseImagePicker>
          <BaseButton :to="`/streams/${stream.id}`" variant="outline" icon="lucide:message-square">
            Otwórz stronę transmisji
          </BaseButton>
        </div>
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
            live ? 'Zakończysz ją w panelu transmisji.' : 'Gdy sygnał dotrze, transmisja ruszy sama i otworzy się czat.'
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
definePageMeta({ middleware: 'auth', compactNav: true })
useHead({ title: 'Nadawaj' })

const { stream, live, ingest, ingestFailure, save, uploadThumbnail } = await useStudio()
</script>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.links {
  display: flex;
  gap: 0.75rem;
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

@media (width < 48rem) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
