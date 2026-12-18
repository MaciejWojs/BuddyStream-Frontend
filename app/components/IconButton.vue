<template>
  <button type="button" :aria-label="label" :title="label">
    <Icon :name="icon" size="1.25rem" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup lang="ts">
/** A button with only an icon. `label` is what it does. */
defineProps<{ icon: string, label: string }>()
</script>

<style scoped>
button {
  position: relative;
  display: inline-grid;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border: 0;
  border-radius: var(--radius);
  background: none;
  color: inherit;
  cursor: pointer;
}

button:hover {
  background: var(--color-raised);
}
</style>
