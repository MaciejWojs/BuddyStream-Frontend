<template>
  <!-- The focus lets a tap show the buttons, because on a phone nothing hovers. -->
  <div class="message" :tabindex="removable || blockable ? -1 : undefined">
    <UserAvatar
      :name="message.author.username"
      :avatar-key="message.author.avatar_key"
      :placeholder="message.author.avatar_placeholder"
      :size="1.75"
    />
    <div class="content">
      <p class="meta">
        <span class="author">{{ message.author.username }}</span>
        <time :datetime="message.createdAt">{{ time }}</time>
        <span v-if="message.updatedAt">{{ $t('chat.edited') }}</span>
      </p>
      <p class="body">{{ message.body }}</p>
    </div>
    <div v-if="removable || blockable" class="tools">
      <button
        v-if="blockable"
        type="button"
        :aria-label="$t('chat.blockWhom', { name: message.author.username })"
        :title="$t('chat.blockWhom', { name: message.author.username })"
        @click="emit('block')"
      >
        <Icon name="lucide:ban" size="1.125rem" aria-hidden="true" />
      </button>
      <button
        v-if="removable"
        type="button"
        :aria-label="$t('chat.remove')"
        :title="$t('chat.remove')"
        @click="emit('remove')"
      >
        <Icon name="lucide:trash-2" size="1.125rem" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const { message } = defineProps<{
  message: Pick<ChatMessage, 'author' | 'body' | 'createdAt' | 'updatedAt'>
  removable?: boolean
  blockable?: boolean
}>()
const emit = defineEmits<{ remove: []; block: [] }>()

const time = computed(() =>
  new Date(message.createdAt).toLocaleTimeString(getLanguage(), { hour: '2-digit', minute: '2-digit' })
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
.message:has(:focus) {
  background: var(--color-raised);
}

.message:focus {
  outline: none;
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

@media (hover: none) {
  .message:focus-within {
    background: var(--color-raised);
  }

  /* The first tap only shows the buttons. */
  .tools {
    pointer-events: none;
  }

  .message:focus-within .tools {
    opacity: 1;
    pointer-events: auto;
  }

  button {
    width: 2.75rem;
    height: 2.75rem;
  }
}
</style>
