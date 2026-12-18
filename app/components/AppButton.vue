<template>
  <button class="button" :type :disabled="pending" :aria-busy="pending || undefined">
    <slot />
  </button>
</template>

<script setup lang="ts">
const { type = 'button', pending = false } = defineProps<{
  type?: 'button' | 'submit'
  pending?: boolean
}>()
</script>

<style scoped>
.button {
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 0;
  border-radius: var(--radius);
  background: var(--color-brand);
  color: var(--color-on-brand);
  font: 600 0.875rem/1.43 var(--font-body);
  cursor: pointer;
}

.button:hover {
  background: var(--color-brand-hover);
}

.button:disabled {
  opacity: 0.6;
  cursor: progress;
}
</style>
