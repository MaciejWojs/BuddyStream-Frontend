<template>
  <section class="chat" :class="{ large: settings.large, timeless: !settings.times }" :aria-label="title">
    <div class="heading">
      <h2>{{ title }}</h2>
      <ChatModeration
        v-if="moderation && (permissions?.canRestore || permissions?.canBlock)"
        :moderation
        :permissions
        :get-name
      />
      <ChatSettings v-model="settings" />
    </div>

    <div class="scroll">
      <ol v-if="status === 'joined' && messages.length" role="log" aria-label="Wiadomości">
        <ChatMessageItem
          v-for="message in messages"
          :key="message.id"
          :message
          v-bind="getAuthor(message)"
          :removable="!closedNote && !!remove && (permissions?.canDelete || message.authorId === user?.id)"
          :blockable="!closedNote && permissions?.canBlock && message.authorId !== user?.id"
          @remove="removeMessage(message.id)"
          @block="askToBlock(message.authorId)"
        />
      </ol>
      <div v-else class="notice" role="status">
        <p>{{ notices[status] }}</p>
        <BaseButton v-if="status === 'not_live' || status === 'failed'" variant="secondary" @click="emit('retry')">
          Sprawdź ponownie
        </BaseButton>
      </div>
    </div>

    <div role="status">
      <p v-if="undoable && undo" class="undo">
        <span>{{ undo.text }}</span>
        <BaseButton variant="secondary" @click="revert">Cofnij</BaseButton>
      </p>
    </div>

    <p v-if="closedNote" class="footer">{{ closedNote }}</p>
    <p v-else-if="!user" class="footer"><NuxtLink to="/login">Zaloguj się</NuxtLink>, żeby pisać na czacie.</p>
    <p v-else-if="blockedUntil" class="footer" role="status">
      Moderator zablokował ci pisanie do {{ formatBlockEnd(blockedUntil) }}. Czat możesz dalej czytać.
    </p>
    <ChatComposer v-else v-model:failure="failure" class="footer" :status :send="send!" />

    <ChatBlockDialog v-if="permissions?.canBlock" ref="blockDialog" :name="getName(blockTarget)" @confirm="block" />
  </section>
</template>

<script setup lang="ts">
type Chat = ReturnType<typeof useChat>

const {
  title = 'Czat',
  messages,
  status,
  send,
  remove,
  permissions,
  moderation
} = defineProps<{
  title?: string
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

const { user } = storeToRefs(useUserStore())
const settings = useLocalStorage('chat-settings', { times: true, large: false }, { initOnMounted: true })

const notices = {
  connecting: 'Łączymy z czatem…',
  joined: 'Nikt jeszcze nic nie napisał.',
  not_live: 'Czat otworzy się, gdy transmisja ruszy.',
  not_found: 'Nie ma takiej transmisji.',
  failed: 'Nie udało się połączyć z czatem.'
}

// Real messages carry only the id of their author, and the backend has no way yet to look up a name.
function getAuthor({ author, authorId }: Pick<ChatMessage, 'author' | 'authorId'>) {
  const known = author ?? (authorId === user.value?.id ? user.value : null)
  return known
    ? { author: known.username, avatarKey: known.avatar_key, placeholder: known.avatar_placeholder }
    : { author: `Widz ${authorId.slice(-4)}` }
}

/** Somebody in the moderation list may have written nothing that is still here. */
function getName(userId: string) {
  return getAuthor(messages.find(({ authorId }) => authorId === userId) ?? { authorId: userId }).author
}

const { failure, undo, undoable, attempt, revert } = useUndo()

const removeMessage = (id: string) =>
  attempt(async () => {
    await remove!(id)
    if (permissions?.canRestore) return { text: 'Usunięto wiadomość.', action: () => moderation!.restore(id) }
  })

const blockDialog = useTemplateRef('blockDialog')
const blockTarget = ref('')

function askToBlock(userId: string) {
  blockTarget.value = userId
  blockDialog.value?.open()
}

const block = (seconds: number) =>
  attempt(async () => {
    const userId = blockTarget.value
    const end = await moderation!.block(userId, seconds)
    return { text: `${getName(userId)}: blokada do ${formatBlockEnd(end)}.`, action: () => moderation!.unblock(userId) }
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
  margin-right: auto;
}

.large ol :deep(.body) {
  font-size: 1.125rem;
}

.timeless ol :deep(time) {
  display: none;
}

/* Reversed, so that the browser keeps it scrolled to the newest message. */
.scroll {
  display: flex;
  flex: 1;
  flex-direction: column-reverse;
  min-height: 0;
  overflow-y: auto;
}

ol {
  margin: 0;
  padding: 0.5rem;
  list-style: none;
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
