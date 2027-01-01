<template>
  <ChatPanel
    :title="stream?.title"
    :messages
    :status
    :send
    :remove
    :permissions
    :blocked-until
    :moderation
    :closed-note="ended ? $t('watch.chatClosed') : undefined"
    @retry="join"
  />
</template>

<script setup lang="ts">
/** Only the chat, to keep next to a game or on another screen. */
definePageMeta({ middleware: 'auth', layout: 'window' })
const { t } = useI18n()

const id = useRoute().params.id as string
const { data: stream } = await useAsyncData(`stream-${id}`, () => useStreamsApi().get(id))
// Above the form, so that a moderator can still write.
useHead({
  htmlAttrs: { style: '--snackbar-bottom: 10rem' },
  title: () => `${t('chat.title')}: ${stream.value?.title ?? t('common.stream')}`
})

const ended = ref(stream.value?.status === 'ended')
const { messages, status, permissions, blockedUntil, join, send, remove, moderation } = useChat(id, {
  onEnded: () => {
    ended.value = true
  },
  onChanged: appearance => {
    if (stream.value) stream.value = { ...stream.value, ...appearance }
  }
})
</script>

<style scoped>
.chat {
  padding: 0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
}
</style>
