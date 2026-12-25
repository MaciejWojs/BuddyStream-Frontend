<template>
  <div v-if="user" class="studio">
    <div class="content">
      <header>
        <StatusBadge live />
        <h1>Na antenie: <BaseElapsedTime :since="stream.startedAt" /></h1>
        <BaseButton variant="danger" @click="dialog?.showModal()">Zakończ transmisję</BaseButton>
      </header>

      <div class="overview">
        <StreamThumbnail :thumbnail-key="stream.thumbnail_key" :placeholder="stream.thumbnail_placeholder" />
        <dl>
          <div class="live">
            <dt>widzów teraz</dt>
            <dd>{{ formatNumber(stream.viewers) }}</dd>
          </div>
          <div>
            <dt>wiadomości na czacie</dt>
            <dd>{{ formatNumber(530 + messages.length) }}</dd>
          </div>
          <div>
            <dt>nowych obserwujących</dt>
            <dd>12</dd>
          </div>
        </dl>
      </div>

      <div class="panels">
        <BasePanel :title="stream.title">
          <div class="picture">
            <StreamThumbnail :thumbnail-key="stream.thumbnail_key" :placeholder="stream.thumbnail_placeholder" />
            <div>
              <p>Miniatura na stronie głównej</p>
              <BaseImagePicker :upload="changeThumbnail">Zmień miniaturę</BaseImagePicker>
            </div>
          </div>
        </BasePanel>
        <ModeratorsPanel title="Moderatorzy czatu" />
      </div>
    </div>

    <ChatPanel :messages :status :send :remove :permissions :moderation />

    <dialog ref="dialog" aria-labelledby="end-title" closedby="any">
      <h2 id="end-title">Zakończyć transmisję?</h2>
      <p>Widzowie stracą obraz, a czat się zamknie. Nagranie pojawi się na twoim kanale.</p>
      <form method="dialog">
        <BaseButton type="submit" variant="outline">Nadawaj dalej</BaseButton>
        <BaseButton variant="danger" @click="navigateTo(`/channels/${user.username}`)">Zakończ</BaseButton>
      </form>
    </dialog>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
useHead({ title: 'Na antenie' })

const { user } = storeToRefs(useUserStore())
const dialog = useTemplateRef('dialog')

// MOCK: the backend never marks a stream as live yet, so this page always shows the sample one.
const getStream = useStream()
const { data } = await useAsyncData('own-stream', () => getStream(SAMPLE_OWN_STREAM))
const stream = ref(data.value as StreamSummary)
const { messages, status, permissions, send, remove, moderation } = useMockChat(stream.value)

async function changeThumbnail(image: File) {
  stream.value.thumbnail_key = URL.createObjectURL(image)
}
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

header .button {
  margin-left: auto;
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
  grid-template-columns: minmax(0, 11rem) 1fr;
  align-items: center;
  gap: 1rem;
}

.picture p {
  margin-bottom: 0.75rem;
}

dialog {
  width: 28rem;
  padding: 1.5rem;
  border: 1px solid var(--color-line);
  border-radius: 1rem;
  background: var(--color-surface);
  color: var(--color-text);
}

dialog::backdrop {
  background: rgb(0 0 0 / 60%);
}

dialog p {
  margin: 0.75rem 0 1.5rem;
  color: var(--color-text-muted);
}

dialog form {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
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
