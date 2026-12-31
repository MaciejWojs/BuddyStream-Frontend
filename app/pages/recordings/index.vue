<template>
  <div>
    <h1>{{ $t('common.recordings') }}</h1>
    <StreamGrid v-if="recordings?.length" :items="recordings" />
    <NoRecordings v-else :failed="!!error" />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('common.recordings') })

const { data: recordings, error } = await useAsyncData('recordings', useRecordingsApi().list)
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}
</style>
