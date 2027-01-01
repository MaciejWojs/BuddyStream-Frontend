<template>
  <div class="reactions" role="group" :aria-label="$t('watch.rating')">
    <button
      v-for="{ name, icon, label, count } in buttons"
      :key="name"
      type="button"
      :title="label"
      :aria-label="`${label}: ${formatNumber(count)}`"
      :aria-pressed="reactions.own === name"
      :disabled="disabled || pending"
      @click="toggle(name)"
    >
      <Icon :name="icon" size="1.25rem" aria-hidden="true" />
      {{ formatNumber(count) }}
    </button>
    <p class="failure" role="alert">{{ failure }}</p>
  </div>
</template>

<script setup lang="ts">
const { reactions, react } = defineProps<{
  reactions: StreamReactions
  react: ReturnType<typeof useChat>['react']
  disabled?: boolean
}>()

const { t } = useI18n()
const buttons = computed(
  () =>
    [
      { name: 'like', icon: 'lucide:thumbs-up', label: t('watch.like'), count: reactions.likes },
      { name: 'dislike', icon: 'lucide:thumbs-down', label: t('watch.dislike'), count: reactions.dislikes }
    ] as const
)

const pending = ref(false)
const failure = ref('')

async function toggle(name: StreamReaction) {
  pending.value = true
  failure.value = ''
  try {
    await react(reactions.own === name ? null : name)
  } catch (error) {
    failure.value = describeChatError(error)
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
.reactions {
  position: relative;
  display: flex;
  border-radius: var(--radius);
  background: var(--color-raised);
}

button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 0;
  border-radius: var(--radius);
  background: none;
  color: var(--color-text);
  font: 600 0.875rem/1.43 var(--font-body);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

button:hover {
  background: var(--color-line);
}

button[aria-pressed='true'] {
  color: var(--color-brand-text);
}

button[aria-pressed='true'] :deep(svg) {
  fill: currentColor;
}

button:disabled {
  cursor: not-allowed;
}

/* Out of the flow, so that the row does not jump. */
.failure {
  position: absolute;
  top: calc(100% + 0.25rem);
  right: 0;
  color: var(--color-error-text);
  font-size: 0.8125rem;
  white-space: nowrap;
}

@media (width < 48rem) {
  .failure {
    right: auto;
    left: 0;
  }
}
</style>
