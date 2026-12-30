<template>
  <!-- The same page that OBS opens, so it shows also the alerts that come in the meantime. -->
  <iframe :src="address" :title="$t('alerts.previewTitle')" />
</template>

<script setup lang="ts">
defineProps<{ address: string }>()
</script>

<style scoped>
iframe {
  display: block;
  width: 100%;
  height: 21rem;
  border: 0;
  border-radius: var(--radius);
  background: var(--color-raised);
  /* As in the page inside. Otherwise the browser would paint it white in the dark mode. */
  color-scheme: light;
}
</style>
