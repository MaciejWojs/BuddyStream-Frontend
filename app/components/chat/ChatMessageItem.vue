<template>
  <div class="message">
    <UserAvatar
      :name="message.author.username"
      :avatar-key="message.author.avatar_key"
      :placeholder="message.author.avatar_placeholder"
      :size="1.75"
    />
    <div class="content">
      <p class="meta">
        <span class="author" :class="{ moderator: message.moderator }">{{ message.author.username }}</span>
        <Icon
          v-if="message.moderator"
          name="lucide:shield-check"
          size="1rem"
          class="moderator"
          role="img"
          aria-label="Moderator"
        />
        <span v-if="message.at !== undefined">{{ formatDuration(message.at) }}</span>
        <time v-else :datetime="message.createdAt">{{ time }}</time>
        <span v-if="message.updatedAt">edytowano</span>
      </p>
      <p class="body">{{ message.body }}</p>
    </div>
    <div v-if="removable || blockable" class="tools">
      <button
        v-if="blockable"
        type="button"
        :aria-label="`Zablokuj: ${message.author.username}`"
        :title="`Zablokuj: ${message.author.username}`"
        @click="emit('block')"
      >
        <Icon name="lucide:ban" size="1.125rem" aria-hidden="true" />
      </button>
      <button v-if="removable" type="button" aria-label="Usuń wiadomość" title="Usuń wiadomość" @click="emit('remove')">
        <Icon name="lucide:trash-2" size="1.125rem" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const { message } = defineProps<{
  message: Pick<ChatMessage, 'author' | 'body' | 'createdAt' | 'updatedAt' | 'moderator' | 'at'>
  removable?: boolean
  blockable?: boolean
}>()
const emit = defineEmits<{ remove: []; block: [] }>()

const time = computed(() =>
  new Date(message.createdAt).toLocaleTimeString('pl', { hour: '2-digit', minute: '2-digit' })
)
</script>

<style scoped>
.message {
  position: relative;
  display: flex;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: var(--radius);
}

.message:hover,
.message:focus-within {
  background: var(--color-raised);
}

.content {
  min-width: 0;
}

.meta {
  display: flex;
  gap: 0.5rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

.author {
  overflow: hidden;
  color: var(--color-text);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta .moderator {
  flex: none;
  color: var(--color-brand-text);
}

.body {
  font-size: 0.9375rem;
  overflow-wrap: anywhere;
}

.tools {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  display: flex;
  border-radius: 0.5rem;
  background: var(--color-surface);
  opacity: 0;
}

button {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border: 0;
  border-radius: 0.5rem;
  background: none;
  color: var(--color-error-text);
  cursor: pointer;
}

.message:hover .tools,
.tools:focus-within {
  opacity: 1;
}
</style>
