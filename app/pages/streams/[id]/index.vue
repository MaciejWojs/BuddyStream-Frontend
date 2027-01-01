<template>
  <WatchLayout :item="stream">
    <template #video>
      <VideoPlayer v-if="stream?.status === 'live'" :item="stream" />
      <div v-else class="notice">
        <Icon :name="stream ? 'lucide:clock' : 'lucide:radio'" size="2.5rem" aria-hidden="true" />
        <template v-if="stream">
          <h2>{{ $t('watch.ended') }}</h2>
          <p>{{ $t('watch.endedText') }}</p>
          <BaseButton :to="`/channels/${stream.owner.username}`" variant="secondary">{{
            $t('watch.toChannel')
          }}</BaseButton>
        </template>
        <template v-else>
          <h1 class="visually-hidden">{{ $t('common.stream') }}</h1>
          <p>{{ $t(`watch.${status}`) }}</p>
        </template>
      </div>
    </template>

    <template #actions>
      <StreamReactions
        v-if="isLoggedIn && stream?.status === 'live'"
        :reactions
        :react
        :disabled="status !== 'joined'"
      />
      <span v-if="stream?.status === 'live'">
        {{ $t('watch.onAir') }} <BaseElapsedTime :since="stream.startedAt" />
      </span>
      <EndStream v-if="canInterrupt" :end />
    </template>

    <template #chat>
      <ChatPanel
        :popout="isLoggedIn && stream?.status === 'live' ? id : undefined"
        :messages
        :status
        :send
        :remove
        :permissions
        :blocked-until
        :moderation
        :closed-note="stream?.status === 'ended' ? $t('watch.chatClosed') : undefined"
        @retry="join"
      />
    </template>
  </WatchLayout>
</template>

<script setup lang="ts">
definePageMeta({ compactNav: true, immersive: true, key: route => route.fullPath })
const { t } = useI18n()

const id = useRoute().params.id as string
const streams = useStreamsApi()
const { data: stream, refresh } = await useAsyncData(`stream-${id}`, () => streams.get(id))

const { user, isLoggedIn } = storeToRefs(useUserStore())

useHead({ title: () => stream.value?.title ?? t('common.stream') })
useSeoMeta({ description: () => stream.value?.description })

const { messages, status, permissions, blockedUntil, reactions, join, send, remove, react, moderation } = useChat(id, {
  onEnded: refresh,
  onChanged: appearance => {
    if (stream.value) stream.value = { ...stream.value, ...appearance }
  }
})

useGuestViewer(id)

// For the number of viewers. The chat tells the page about the changes and the end.
usePolling(stream, () => streams.get(id))

const { can } = usePermissions()
const canInterrupt = computed(() => {
  const isLive = stream.value?.status === 'live'
  const isOwn = stream.value?.owner.id === user.value?.id
  return isLive && !isOwn && can('STREAM.END')
})
async function end() {
  await streams.end(id)
  await refresh()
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

@media (width < 48rem), (height < 30rem) {
  .notice {
    gap: 0.5rem;
    padding: 1rem 3rem;
  }

  .notice > :deep(svg) {
    display: none;
  }

  h2 {
    font-size: 1.125rem;
  }
}
</style>
