<template>
  <div class="studio">
    <div class="content">
      <header>
        <StatusBadge :live="isPublic" :label="$t('live.private')" />
        <h1 v-if="stream.publishedAt">{{ $t('watch.onAir') }} <BaseElapsedTime :since="stream.publishedAt" /></h1>
        <h1 v-else>{{ $t('live.onlyYou') }}</h1>
        <BaseButton v-if="isPublic" :to="`/streams/${stream.id}`" variant="outline" icon="lucide:message-square">{{
          $t('studio.openStream')
        }}</BaseButton>
        <BaseButton v-else icon="lucide:globe" :pending @click="show">{{ $t('live.publish') }}</BaseButton>
      </header>
      <p v-if="stream.privateUntil" class="hint">{{ $t('live.limit', { end: formatEnd(stream.privateUntil) }) }}</p>
      <p v-else class="hint">{{ $t('live.howToEnd') }}</p>
      <StudioLinks />

      <div class="overview">
        <VideoPlayer v-if="stream.playbackUrl" preview :item="stream" />
        <StreamThumbnail v-else :thumbnail-key="stream.thumbnail_key" :placeholder="stream.thumbnail_placeholder" />
        <dl>
          <div class="live">
            <dt>{{ $t('statistics.viewers') }}</dt>
            <dd>{{ statistics ? formatNumber(statistics.viewers) : '–' }}</dd>
          </div>
          <div>
            <dt>{{ $t('statistics.chatters') }}</dt>
            <dd>{{ statistics ? formatNumber(statistics.chatters) : '–' }}</dd>
          </div>
          <div>
            <dt>{{ $t('statistics.perMinute') }}</dt>
            <dd>{{ statistics ? formatNumber(Math.round(statistics.messagesPerMinute * 10) / 10) : '–' }}</dd>
          </div>
        </dl>
      </div>

      <div class="panels">
        <BasePanel :title="$t('live.see')">
          <StreamForm :stream :save />
          <div class="picture">
            <StreamThumbnail :thumbnail-key="stream.thumbnail_key" :placeholder="stream.thumbnail_placeholder" />
            <div>
              <p>{{ $t('live.homeThumbnail') }}</p>
              <ThumbnailPicker :upload="uploadThumbnail">{{ $t('live.changeThumbnail') }}</ThumbnailPicker>
            </div>
          </div>
        </BasePanel>
        <ModeratorsPanel :title="$t('live.moderators')" />
      </div>
    </div>

    <ChatPanel
      :popout="isPublic ? stream.id : undefined"
      :messages
      :status
      :send
      :remove
      :permissions
      :moderation
      @retry="join"
    />
  </div>
</template>

<script setup lang="ts">
/** What the studio shows during a stream. */
const { stream, publish } = defineProps<{
  stream: NonNullable<OwnChannel['stream']>
  save: (body: StreamBody) => Promise<void>
  uploadThumbnail: (image: File) => Promise<void>
  publish: () => Promise<void>
}>()
const { t } = useI18n()

const isPublic = computed(() => !!stream.publishedAt)
const { statistics } = useLiveStatistics()
const { messages, status, permissions, join, send, remove, moderation } = useChat(stream.id)
// The chat opens together with the stream.
watch(isPublic, () => join())

const snackbar = useSnackbar()
const pending = ref(false)
async function show() {
  pending.value = true
  try {
    await publish()
  } catch (error) {
    snackbar.show(describeApiError(error, { 'stream.status.not_live': t('endStream.over') }))
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
.studio {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr) 21.5rem;
  height: var(--page-height);
  /* Without the padding of the page. */
  margin: calc(-1 * var(--page-padding));
}

.content {
  display: grid;
  align-content: start;
  gap: 1.5rem;
  overflow-y: auto;
  padding: 1.5rem;
}

header {
  display: flex;
  align-items: center;
  gap: 1rem;
}

h1 {
  margin-right: auto;
}

.hint {
  max-width: 48rem;
  color: var(--color-text-muted);
}

.overview {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 16rem;
  gap: 1.5rem;
}

dl {
  display: grid;
  gap: 0.75rem;
  margin: 0;
}

dl > div {
  display: flex;
  flex-direction: column-reverse;
  justify-content: center;
  padding: 1rem 1.5rem;
  border-radius: 1rem;
  background: var(--color-surface);
}

dt,
.picture p {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

dd {
  margin: 0;
  font: 700 2.25rem/1.17 var(--font-heading);
}

.live dd {
  color: var(--color-live-text);
}

.panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1.5rem;
}

.picture {
  display: grid;
  margin-top: 1.5rem;
  grid-template-columns: minmax(0, 11rem) 1fr;
  align-items: center;
  gap: 1rem;
}

.picture p {
  margin-bottom: 0.75rem;
}

@media (width < 60rem), (height < 30rem) {
  .studio {
    grid-template: auto min(36rem, var(--page-height)) / minmax(0, 1fr);
    height: auto;
  }

  header {
    flex-wrap: wrap;
  }

  .overview,
  .panels {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width < 48rem), (height < 30rem) {
  .content {
    gap: 1rem;
    padding: var(--page-padding);
  }

  h1 {
    font-size: 1.375rem;
  }

  dl {
    gap: 0.5rem;
  }

  dl > div {
    justify-content: flex-end;
    padding: 0.5rem;
    overflow-wrap: anywhere;
  }

  dt {
    font-size: 0.8125rem;
    line-height: 1.3;
  }

  dd {
    font-size: min(1.5rem, 6.5vw);
  }
}

@media (width < 48rem) and (height >= 30rem) {
  dl {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* On its side the numbers stay beside the picture, which would otherwise be taller than the window. */
@media (height < 30rem) {
  .overview {
    grid-template-columns: minmax(0, 1fr) 10rem;
    align-items: start;
    gap: 1rem;
  }
}

@media (width < 30rem) {
  .picture {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
