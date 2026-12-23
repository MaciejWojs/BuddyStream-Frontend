<template>
  <NuxtLink v-if="to" :to class="button" :class="variant">
    <Icon v-if="icon" :name="icon" aria-hidden="true" />
    <slot />
  </NuxtLink>
  <button v-else class="button" :class="variant" :type :disabled="pending" :aria-busy="pending || undefined">
    <Icon v-if="icon" :name="icon" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup lang="ts">
const {
  type = 'button',
  variant = 'primary',
  pending = false
} = defineProps<{
  type?: 'button' | 'submit'
  variant?: 'primary' | 'secondary' | 'outline' | 'danger'
  /** Name of an icon, such as `lucide:radio`. */
  icon?: string
  /** Renders a link that looks like a button. */
  to?: string
  pending?: boolean
}>()
</script>

<style scoped>
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 1px solid transparent;
  border-radius: var(--radius);
  font: 600 0.875rem/1.43 var(--font-body);
  cursor: pointer;
}

.button:hover {
  text-decoration: none;
}

.button:disabled {
  opacity: 0.6;
  cursor: progress;
}

.button :deep(svg) {
  flex: none;
  font-size: 1.25rem;
}

.primary {
  background: var(--color-brand);
  color: var(--color-on-brand);
}

.primary:hover {
  background: var(--color-brand-hover);
}

.danger {
  background: var(--color-error);
  color: var(--color-on-brand);
}

.danger:hover {
  filter: brightness(1.1);
}

.secondary {
  background: var(--color-raised);
  color: var(--color-text);
}

.outline {
  border-color: var(--color-field-line);
  background: none;
  color: var(--color-text);
}

.secondary:hover,
.outline:hover {
  background: var(--color-line);
}
</style>
