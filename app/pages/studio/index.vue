<template>
  <div>
    <div class="heading">
      <h1>{{ stream ? $t('studio.yours') : $t('channel.prepare') }}</h1>
      <StatusBadge v-if="stream" :live="isPublic" :label="live ? $t('live.private') : $t('studio.waiting')" />
      <div class="links">
        <BaseButton to="/studio/alerts" variant="secondary" icon="lucide:bell-ring">{{
          $t('common.alerts')
        }}</BaseButton>
        <BaseButton to="/studio/chat" variant="secondary" icon="lucide:message-square-text">{{
          $t('common.chatOverlay')
        }}</BaseButton>
        <BaseButton to="/studio/recordings" variant="secondary" icon="lucide:film">{{
          $t('ownRecordings.title')
        }}</BaseButton>
        <BaseButton to="/studio/statistics" variant="secondary" icon="lucide:chart-column">{{
          $t('common.statistics')
        }}</BaseButton>
      </div>
    </div>

    <PublishingBanner :publishing />

    <div class="columns">
      <BasePanel :title="$t('studio.willSee')">
        <StreamForm :stream :save />
        <div class="picker">
          <BaseImagePicker :upload="uploadThumbnail">
            {{ stream?.thumbnail_key || chosenThumbnail ? $t('studio.otherThumbnail') : $t('studio.thumbnail') }}
          </BaseImagePicker>
          <BaseButton
            v-if="stream && isPublic"
            :to="`/streams/${stream.id}`"
            variant="outline"
            icon="lucide:message-square"
          >
            {{ $t('studio.openStream') }}
          </BaseButton>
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
          :title="isPublic ? $t('studio.youAreLive') : live ? $t('live.onlyYou') : $t('studio.waitingLong')"
          :text="
            isPublic
              ? $t('live.howToEnd')
              : live
                ? $t('studio.privateText')
                : publishing.streams
                  ? $t('studio.waitingPublicText')
                  : $t('studio.waitingText')
          "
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

const { stream, live, isPublic, ingest, ingestFailure, publishing, chosenThumbnail, save, uploadThumbnail } =
  await useStudio()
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

  .links {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (36rem <= width < 60rem) {
  .links {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
