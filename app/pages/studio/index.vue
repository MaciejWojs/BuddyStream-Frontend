<template>
  <div>
    <div class="heading">
      <h1>{{ stream ? $t('studio.yours') : $t('channel.prepare') }}</h1>
      <StatusBadge v-if="stream" :live :label="$t('studio.waiting')" />
      <div class="links">
        <BaseButton to="/studio/alerts" variant="secondary" icon="lucide:bell-ring">{{
          $t('common.alerts')
        }}</BaseButton>
        <BaseButton to="/studio/statistics" variant="secondary" icon="lucide:chart-column">{{
          $t('common.statistics')
        }}</BaseButton>
      </div>
    </div>

    <div class="columns">
      <BasePanel :title="$t('studio.willSee')">
        <StreamForm :stream :save />
        <div v-if="stream" class="picker">
          <BaseImagePicker :upload="uploadThumbnail">
            {{ stream.thumbnail_key ? $t('studio.otherThumbnail') : $t('studio.thumbnail') }}
          </BaseImagePicker>
          <BaseButton :to="`/streams/${stream.id}`" variant="outline" icon="lucide:message-square">
            {{ $t('studio.openStream') }}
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
          :title="live ? $t('studio.youAreLive') : $t('studio.waitingLong')"
          :text="live ? $t('studio.youAreLiveText') : $t('studio.waitingText')"
        >
          <BaseButton v-if="live" to="/studio/live" variant="secondary">{{ $t('studio.openLive') }}</BaseButton>
        </BaseEmptyState>
        <BasePanel :title="$t('studio.connect')">
          <div v-if="ingest" class="fields">
            <BaseCopyField :label="$t('studio.server')" :value="ingest.server" />
            <BaseCopyField :label="$t('studio.key')" :value="ingest.streamKey" secret />
            <p class="description">{{ $t('studio.keyWarning') }}</p>
          </div>
          <p v-else class="description">
            {{ ingestFailure || $t('studio.keyLater') }}
          </p>
        </BasePanel>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
const { t } = useI18n()
useHead({ title: () => t('common.goLive') })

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
