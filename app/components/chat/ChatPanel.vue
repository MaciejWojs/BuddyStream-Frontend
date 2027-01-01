<template>
  <section
    class="chat"
    :class="{ large: settings.chatLarge, timeless: !settings.chatTimes, titled: title }"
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
      <ChatSettings />
    </div>

    <ChatMessageList v-if="status === 'joined' && messages.length" v-slot="{ message }" :messages>
      <ChatMessageItem
        :message
        :removable="!closedNote && !!remove && (permissions?.canDelete || message.authorId === user?.id)"
        :blockable="!closedNote && permissions?.canBlock && message.authorId !== user?.id"
        @remove="removeMessage(message)"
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
      <p v-if="notice" class="change">{{ notice }}</p>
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
    <ChatComposer v-else class="footer" :status :send="send!" />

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
const { settings } = storeToRefs(useSettingsStore())

const isModerator = computed(
  () => permissions && (permissions.canDelete || permissions.canRestore || permissions.canBlock)
)
const notice = refAutoReset('', 8000)
watch(isModerator, (now, before) => {
  // Before joining it is not known yet.
  if (before === undefined) return
  notice.value = now ? t('chat.nowModerator') : t('chat.noModerator')
})

const { announce, message: announced, show } = useSnackbar()
const describe = describeChatError

const removeMessage = (message: ChatMessage) =>
  announce(t('chat.removed'), remove!(message), {
    describe,
    undo: permissions?.canRestore
      ? () => announce(t('chat.restored'), moderation!.restore(message), { describe })
      : undefined
  })

// Without the chat nothing can be undone.
onBeforeUnmount(() => {
  if (announced.value?.undo) announced.value = null
})

const blockDialog = useTemplateRef('blockDialog')
const blockTarget = ref<UserSummary>()

function askToBlock(author: UserSummary) {
  blockTarget.value = author
  blockDialog.value?.open()
}

async function block(seconds: number) {
  const { id, username } = blockTarget.value!
  // The text needs the end from the answer.
  const blocking = moderation!.block(id, seconds)
  try {
    const end = await blocking
    await announce(t('chat.blocked', { name: username, end: formatEnd(end) }), blocking, {
      describe,
      undo: () => announce(t('chat.unblocked', { name: username }), moderation!.unblock(id), { describe })
    })
  } catch (error) {
    show(describe(error))
  }
}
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

.change {
  padding: 0.5rem 1rem;
  background: var(--color-raised);
  font-size: 0.875rem;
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

@media (width < 48rem), (height < 30rem) {
  .footer {
    order: 2;
    padding: 0.5rem 1rem;
  }

  p.footer {
    min-height: 3.75rem;
    align-content: center;
  }

  /* The buttons move down to the right corner of the footer, so that the messages get the height of the heading. */
  .chat:not(.titled) {
    .heading {
      z-index: 1;
      order: 1;
      align-self: flex-end;
      min-height: 0;
      margin: 0.5rem 0 -3.25rem;
      border: 0;
    }

    h2 {
      position: absolute;
      width: 1px;
      height: 1px;
      clip-path: inset(50%);
    }

    p.footer {
      padding-right: 7rem;
    }
  }
}
</style>
