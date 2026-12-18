<template>
  <section class="panel">
    <h2>{{ title }}</h2>
    <slot />
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<style scoped>
.panel {
  padding: 1.5rem;
  border-radius: 1rem;
  background: var(--color-surface);
}

h2 {
  margin-bottom: 1.25rem;
}
</style>
