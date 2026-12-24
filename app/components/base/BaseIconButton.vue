<template>
  <button
    type="button"
    :aria-label="label"
    :title="hotkey ? `${label} (${hotkey.label})` : label"
    :aria-keyshortcuts="hotkey?.keys"
  >
    <Icon :name="icon" size="1.25rem" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup lang="ts">
/** A button with only an icon. `label` is what it does. A `hotkey` is only described here, the parent handles it. */
defineProps<{ icon: string; label: string; hotkey?: { keys: string; label: string } }>()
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
