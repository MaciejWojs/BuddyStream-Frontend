<template>
  <!-- The same page that OBS opens, so it shows also what comes in the meantime. -->
  <iframe :src="address" :title />
</template>

<script setup lang="ts">
defineProps<{ address: string; title: string }>()
</script>

<style scoped>
iframe {
  display: block;
  width: 100%;
  height: min(21rem, 70dvh);
  border: 0;
  border-radius: var(--radius);
  background: var(--color-raised);
  /* As in the page inside. Otherwise the browser would paint it white in the dark mode. */
  color-scheme: light;
}
</style>
