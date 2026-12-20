<template>
  <!-- The server and the browser would not agree on the second. -->
  <ClientOnly>
    <time role="timer">{{ formatDuration(Math.max(0, (now.getTime() - start) / 1000)) }}</time>
    <template #fallback>0:00:00</template>
  </ClientOnly>
</template>

<script setup lang="ts">
/** Counts up from `since`. */
const { since } = defineProps<{ since: string }>()

const start = computed(() => new Date(since).getTime())
const now = useNow({ scheduler: update => useIntervalFn(update, 1000) })
</script>

<style scoped>
time {
  font-variant-numeric: tabular-nums;
}
</style>
