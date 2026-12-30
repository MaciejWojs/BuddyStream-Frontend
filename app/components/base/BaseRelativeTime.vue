<template>
  <NuxtTime :datetime :locale="getLanguage()" relative numeric="auto" />
</template>

<script setup lang="ts">
/** When something happened, such as `2 days ago`. */
defineProps<{ datetime: string }>()
</script>
