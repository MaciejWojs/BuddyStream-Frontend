<template>
  <section
    class="chat"
    :class="{ large: settings.large, timeless: !settings.times }"
    :aria-label="title ?? $t('chat.title')"
  >
    <div class="heading">
      <h2>{{ title ?? $t('chat.title') }}</h2>
      <ChatModeration
        v-if="moderation && (permissions?.canRestore || permissions?.canBlock)"
        :moderation
        :permissions
      />
      <ChatPopout v-if="popout" :stream-id="popout" />
      <ChatSettings v-model="settings" />
    </div>

    <ChatMessageList v-if="status === 'joined' && messages.length" v-slot="{ message }" :messages>
      <ChatMessageItem
        :message
        :removable="!closedNote && !!remove && (permissions?.canDelete || message.authorId === user?.id)"
        :blockable="!closedNote && permissions?.canBlock && message.authorId !== user?.id"
        @remove="removeMessage(message.id)"
        @block="askToBlock(message.author)"
      />
    </ChatMessageList>
    <div v-else class="notice" role="status">
      <p>{{ $t(`chat.${status}`) }}</p>
      <BaseButton v-if="status === 'not_live' || status === 'failed'" variant="secondary" @click="emit('retry')">
        {{ $t('chat.check') }}
      </BaseButton>
    </div>

    <div role="status">
      <p v-if="notice" class="undo">{{ notice }}</p>
      <p v-if="undoable && undo" class="undo">
        <span>{{ undo.text }}</span>
        <BaseButton variant="secondary" @click="revert">{{ $t('chat.undo') }}</BaseButton>
      </p>
    </div>

    <p v-if="closedNote" class="footer">{{ closedNote }}</p>
    <i18n-t v-else-if="!user" keypath="chat.signIn" tag="p" scope="global" class="footer">
      <template #signIn>
        <NuxtLink to="/login">{{ $t('common.signIn') }}</NuxtLink>
      </template>
    </i18n-t>
    <p v-else-if="blockedUntil" class="footer" role="status">
      {{ $t('chat.blockedUntil', { end: formatEnd(blockedUntil) }) }}
    </p>
    <ChatComposer v-else v-model:failure="failure" class="footer" :status :send="send!" />

    <ChatBlockDialog
      v-if="permissions?.canBlock"
      ref="blockDialog"
      :name="blockTarget?.username ?? ''"
      @confirm="block"
    />
  </section>
</template>

<script setup lang="ts">
type Chat = ReturnType<typeof useChat>

const { messages, status, send, remove, permissions, moderation } = defineProps<{
  title?: string
  /** The stream whose chat can be opened in a window of its own. */
  popout?: string
  messages: ChatMessage[]
  status: Chat['status']['value']
  send?: Chat['send']
  remove?: Chat['remove']
  /** What the user may do to others. */
  permissions?: ChatPermissions
  moderation?: Chat['moderation']
  blockedUntil?: string | null
  /** Shown in place of the form once nobody can write any more. */
  closedNote?: string
}>()
const emit = defineEmits<{ retry: [] }>()

const { t } = useI18n()
const { user } = storeToRefs(useUserStore())
const settings = useLocalStorage('chat-settings', { times: true, large: false }, { initOnMounted: true })

const isModerator = computed(
  () => permissions && (permissions.canDelete || permissions.canRestore || permissions.canBlock)
)
const notice = refAutoReset('', 8000)
watch(isModerator, (now, before) => {
  // Before joining it is not known yet.
  if (before === undefined) return
  notice.value = now ? t('chat.nowModerator') : t('chat.noModerator')
})

const { failure, undo, undoable, attempt, revert } = useUndo()

const removeMessage = (id: string) =>
  attempt(async () => {
    await remove!(id)
    if (permissions?.canRestore) return { text: t('chat.removed'), action: () => moderation!.restore(id) }
  })

const blockDialog = useTemplateRef('blockDialog')
const blockTarget = ref<UserSummary>()

function askToBlock(author: UserSummary) {
  blockTarget.value = author
  blockDialog.value?.open()
}

const block = (seconds: number) =>
  attempt(async () => {
    const { id, username } = blockTarget.value!
    const end = await moderation!.block(id, seconds)
    return {
      text: t('chat.blocked', { name: username, end: formatEnd(end) }),
      action: () => moderation!.unblock(id)
    }
  })
</script>

<style scoped>
.chat {
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--color-line);
  background: var(--color-surface);
}

.heading {
  display: flex;
  align-items: center;
  min-height: 3.75rem;
  padding: 0 0.5rem 0 1rem;
  border-bottom: 1px solid var(--color-line);
}

h2 {
  overflow: hidden;
  margin-right: auto;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.large :deep(ol .body) {
  font-size: 1.125rem;
}

.timeless :deep(ol time) {
  display: none;
}

.notice {
  display: grid;
  justify-items: center;
  gap: 1rem;
  margin: auto;
  padding: 1rem;
  color: var(--color-text-muted);
  text-align: center;
}

.undo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.5rem 1rem;
  background: var(--color-raised);
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}

.undo .button {
  flex: none;
  background: var(--color-surface);
}

.footer {
  padding: 1rem;
  border-top: 1px solid var(--color-line);
}

p.footer {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

@media (width < 60rem) {
  .chat {
    border-top: 1px solid var(--color-line);
    border-left: 0;
  }
}
</style>
