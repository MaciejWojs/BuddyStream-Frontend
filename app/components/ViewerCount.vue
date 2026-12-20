<template>
  <p><Icon name="lucide:eye" size="1.25rem" aria-hidden="true" />{{ formatViewers(count) }}</p>
</template>

<script setup lang="ts">
defineProps<{ count: number }>()
</script>

<style scoped>
p {
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-live-text);
  font-size: 0.875rem;
  font-weight: 600;
}
</style>
