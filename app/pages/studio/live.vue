<template>
  <div v-if="stream" class="studio">
    <div class="content">
      <header>
        <StatusBadge live />
        <h1>Na antenie: <BaseElapsedTime v-if="stream.startedAt" :since="stream.startedAt" /></h1>
        <p>Żeby skończyć, zatrzymaj nadawanie w programie.</p>
      </header>

      <div class="overview">
        <StreamThumbnail :thumbnail-key="stream.thumbnail_key" :placeholder="stream.thumbnail_placeholder" />
        <dl>
          <div class="live">
            <dt>widzów teraz</dt>
            <dd>{{ statistics ? formatNumber(statistics.viewers) : '–' }}</dd>
          </div>
          <div>
            <dt>osób pisało na czacie</dt>
            <dd>{{ statistics ? formatNumber(statistics.chatters) : '–' }}</dd>
          </div>
          <div>
            <dt>wiadomości na minutę średnio</dt>
            <dd>{{ statistics ? formatNumber(Math.round(statistics.messagesPerMinute * 10) / 10) : '–' }}</dd>
          </div>
        </dl>
      </div>

      <div class="panels">
        <BasePanel title="Co widzą widzowie">
          <StreamForm :stream :save />
          <div class="picture">
            <StreamThumbnail :thumbnail-key="stream.thumbnail_key" :placeholder="stream.thumbnail_placeholder" />
            <div>
              <p>Miniatura na stronie głównej</p>
              <BaseImagePicker :upload="uploadThumbnail">Zmień miniaturę</BaseImagePicker>
            </div>
          </div>
        </BasePanel>
        <ModeratorsPanel title="Moderatorzy czatu" />
      </div>
    </div>

    <ChatPanel :messages :status :send :remove :permissions :moderation @retry="join" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
useHead({ title: 'Na antenie' })

const { stream, live, save, uploadThumbnail } = await useStudio()
if (!live.value) await navigateTo('/studio')
watch(live, () => navigateTo('/studio'))

const { statistics } = useLiveStatistics()

const { mocks } = useRuntimeConfig().public
const id = stream.value?.id ?? ''
const { messages, status, permissions, join, send, remove, moderation } = mocks ? useMockChat(id) : useChat(id)
</script>

<style scoped>
.studio {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr) 21.5rem;
  height: calc(100vh - var(--header-height));
  /* Without the padding of the page. */
  margin: -2rem;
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

header p {
  margin-left: auto;
  color: var(--color-text-muted);
  font-size: 0.875rem;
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

@media (width < 60rem) {
  .studio {
    grid-template: auto 36rem / minmax(0, 1fr);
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
</style>
