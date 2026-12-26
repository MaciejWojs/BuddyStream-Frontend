<template>
  <WatchLayout :item="stream">
    <template #video>
      <VideoPlayer v-if="stream?.status === 'live'" :item="stream" />
      <div v-else-if="stream?.status === 'ready'" class="notice">
        <Icon name="lucide:radio" size="2.5rem" aria-hidden="true" />
        <h2>Transmisja zaraz się zacznie</h2>
        <p>Obraz pojawi się tu sam, gdy nadawca ruszy.</p>
      </div>
      <div v-else class="notice">
        <Icon :name="stream ? 'lucide:clock' : 'lucide:radio'" size="2.5rem" aria-hidden="true" />
        <template v-if="stream">
          <h2>Transmisja się skończyła</h2>
          <p>Nagranie, jeśli powstało, pojawi się na kanale po kilku minutach.</p>
          <BaseButton :to="`/channels/${stream.owner.username}`" variant="secondary">Przejdź na kanał</BaseButton>
        </template>
        <template v-else>
          <h1 class="visually-hidden">Transmisja</h1>
          <p>{{ notices[status] }}</p>
        </template>
      </div>
    </template>

    <template #actions>
      <StreamReactions v-if="stream?.status === 'live'" :reactions :react :disabled="status !== 'joined'" />
      <span v-if="stream?.status === 'live' && stream.startedAt">
        Na antenie: <BaseElapsedTime :since="stream.startedAt" />
      </span>
      <EndStream v-if="canInterrupt" :end />
    </template>

    <template #chat>
      <ChatPanel
        :messages
        :status
        :send
        :remove
        :permissions
        :blocked-until
        :moderation
        :closed-note="stream?.status === 'ended' ? 'Czat zamknięto razem z transmisją.' : undefined"
        @retry="join"
      />
    </template>
  </WatchLayout>
</template>

<script setup lang="ts">
definePageMeta({ compactNav: true, key: route => route.fullPath })

const id = useRoute().params.id as string
const getStream = useStream()
const { data: stream, refresh } = await useAsyncData(`stream-${id}`, () => getStream(id))

// The chat is only for signed-in users.
const { mocks } = useRuntimeConfig().public
const { user, isLoggedIn } = storeToRefs(useUserStore())
if (!mocks && !isLoggedIn.value) await navigateTo('/login')

useHead({ title: () => stream.value?.title ?? 'Transmisja' })
useSeoMeta({ description: () => stream.value?.description })

const { messages, status, permissions, blockedUntil, reactions, join, send, remove, react, moderation } = mocks
  ? useMockChat(id, stream.value?.status === 'live')
  : useChat(id, {
      onEnded: refresh,
      onChanged: appearance => {
        if (stream.value) stream.value = { ...stream.value, ...appearance }
      }
    })

// Nothing tells the page that a stream has started, only that it has changed or ended. Later this reads the viewers.
usePolling(
  stream,
  () => getStream(id),
  () => (stream.value?.status === 'ready' ? 5000 : 30_000)
)
watch(
  () => stream.value?.status,
  status => {
    if (status === 'live') join()
  }
)

const { can } = usePermissions()
const canInterrupt = computed(() => {
  const isLive = stream.value?.status === 'live'
  const isOwn = stream.value?.owner.id === user.value?.id
  return isLive && !isOwn && can('STREAM.END')
})
const endStream = useEndStream()
async function end() {
  await endStream(id)
  await refresh()
}

const notices = {
  connecting: 'Sprawdzamy transmisję…',
  joined: 'Nie udało się pobrać transmisji. Odśwież stronę.',
  not_live: 'Transmisja jeszcze nie ruszyła albo już się skończyła.',
  not_found: 'Nie ma takiej transmisji. Sprawdź, czy adres jest pełny.',
  failed: 'Nie udało się połączyć z transmisją.'
}
</script>

<style scoped>
.notice {
  display: grid;
  /* Otherwise the limit of the height narrows it too. */
  width: 100%;
  align-content: center;
  justify-items: center;
  gap: 1rem;
  aspect-ratio: 16 / 9;
  max-height: 72vh;
  padding: 2rem;
  background: var(--color-surface);
  color: var(--color-text-muted);
  text-align: center;
}

h2 {
  color: var(--color-text);
  font-size: 1.75rem;
}

.notice p {
  max-width: 28rem;
}
</style>
