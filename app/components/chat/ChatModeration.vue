<template>
  <BaseIconButton icon="lucide:shield" :label="$t('chat.moderation')" popovertarget="chat-moderation" />
  <section id="chat-moderation" popover :aria-label="$t('chat.moderation')" @toggle="onToggle">
    <p v-if="failure" role="alert" class="failure">{{ failure }}</p>

    <template v-if="permissions.canBlock">
      <h3>{{ $t('chat.blockedList') }}</h3>
      <ul v-if="blocks.length">
        <li v-for="{ userId, user, expiresAt } in blocks" :key="userId">
          <p>
            <strong>{{ user.username }}</strong> {{ $t('chat.until', { end: formatBlockEnd(expiresAt) }) }}
          </p>
          <BaseButton
            variant="secondary"
            :aria-label="$t('chat.unblockWhom', { name: user.username })"
            @click="unblock(userId)"
          >
            {{ $t('chat.unblock') }}
          </BaseButton>
        </li>
      </ul>
      <p v-else class="empty">{{ $t('chat.nobodyBlocked') }}</p>
    </template>

    <template v-if="permissions.canRestore">
      <h3>{{ $t('chat.deletedList') }}</h3>
      <ul v-if="messages.length">
        <li v-for="{ id, body, author } in messages" :key="id">
          <p>
            <strong>{{ author.username }}</strong> {{ body }}
          </p>
          <BaseButton variant="secondary" :aria-label="$t('chat.restoreWhat', { body })" @click="restore(id)">{{
            $t('chat.restore')
          }}</BaseButton>
        </li>
      </ul>
      <p v-else class="empty">{{ $t('chat.nothingToRestore') }}</p>
    </template>
  </section>
</template>

<script setup lang="ts">
/** Deleted messages and blocks that a moderator can still undo. Read again each time it opens. */
const { moderation } = defineProps<{
  permissions: ChatPermissions
  moderation: ReturnType<typeof useChat>['moderation']
}>()

const messages = ref<RemovedMessage[]>([])
const blocks = ref<PlacedBlock[]>([])
const failure = ref('')

async function attempt(action: () => Promise<void>) {
  failure.value = ''
  try {
    await action()
  } catch (error) {
    failure.value = describeChatError(error)
  }
}

const load = () =>
  attempt(async () => {
    const result = await moderation.list()
    messages.value = result.messages
    blocks.value = result.blocks
  })

const restore = (id: string) =>
  attempt(async () => {
    await moderation.restore(id)
    messages.value = messages.value.filter(message => message.id !== id)
  })

const unblock = (userId: string) =>
  attempt(async () => {
    await moderation.unblock(userId)
    blocks.value = blocks.value.filter(block => block.userId !== userId)
  })

function onToggle(event: ToggleEvent) {
  if (event.newState === 'open') load()
}
</script>

<style scoped>
[popover] {
  inset: 8.5rem 1rem auto auto;
  width: 24rem;
  max-height: calc(100vh - 10rem);
  padding: 1rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: var(--color-text);
}

h3 {
  margin: 0;
  font: 600 1rem/1.4 var(--font-heading);
}

ul {
  display: grid;
  gap: 0.75rem;
  margin: 0.5rem 0 1.5rem;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

li p {
  min-width: 0;
  font-size: 0.9375rem;
  overflow-wrap: anywhere;
}

li .button {
  flex: none;
}

.empty {
  margin: 0.25rem 0 1.5rem;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.empty:last-child,
ul:last-child {
  margin-bottom: 0;
}

.failure {
  margin-bottom: 0.75rem;
  color: var(--color-error-text);
}
</style>
