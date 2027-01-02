<template>
  <StudioLive v-if="stream && live" :key="stream.id" :stream :save :upload-thumbnail :publish />
  <div v-else>
    <div class="heading">
      <h1>{{ stream ? $t('studio.yours') : $t('channel.prepare') }}</h1>
      <StatusBadge v-if="stream" :label="$t('studio.waiting')" />
      <StudioLinks class="links" />
    </div>

    <PublishingBanner :publishing />

    <div class="columns">
      <BasePanel :title="$t('studio.willSee')">
        <StreamForm :stream :save />
        <div class="picker">
          <BaseImagePicker :upload="uploadThumbnail">
            {{ stream?.thumbnail_key || chosenThumbnail ? $t('studio.otherThumbnail') : $t('studio.thumbnail') }}
          </BaseImagePicker>
        </div>
      </BasePanel>

      <div class="column">
        <img v-if="chosenUrl" class="chosen" :src="chosenUrl" alt="" />
        <StreamThumbnail
          v-else-if="stream?.thumbnail_key || !stream"
          :thumbnail-key="stream?.thumbnail_key"
          :placeholder="stream?.thumbnail_placeholder"
        />
        <BaseEmptyState
          v-if="stream"
          icon="lucide:radio"
          :title="$t('studio.waitingLong')"
          :text="publishing.streams ? $t('studio.waitingPublicText') : $t('studio.waitingText')"
        />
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
const { stream, live, ingest, ingestFailure, publishing, chosenThumbnail, save, uploadThumbnail, publish } =
  await useStudio()
useHead({ title: () => (live.value ? t('live.title') : t('common.goLive')) })
const chosenUrl = useObjectUrl(chosenThumbnail)
</script>

<style scoped>
.heading {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.links {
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

.chosen {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: var(--radius);
  object-fit: cover;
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

@media (width < 60rem), (height < 30rem) {
  .heading {
    flex-wrap: wrap;
  }
}
</style>
