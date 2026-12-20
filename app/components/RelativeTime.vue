<template>
  <NuxtTime :datetime locale="pl" relative numeric="auto" />
</template>

<script setup lang="ts">
/** When something happened, such as „2 dni temu”. */
defineProps<{ datetime: string }>()
</script>
