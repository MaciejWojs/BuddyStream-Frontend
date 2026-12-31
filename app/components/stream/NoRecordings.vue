<template>
  <BaseEmptyState
    icon="lucide:film"
    :title="failed ? $t('recording.failedList') : $t('recording.none')"
    :text="failed ? $t('recording.failedListText') : (text ?? $t('recording.noneText'))"
  />
</template>

<script setup lang="ts">
defineProps<{ failed?: boolean; text?: string }>()
</script>
