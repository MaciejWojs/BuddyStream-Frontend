<template>
  <div>
    <h1>Nagrania</h1>
    <StreamGrid v-if="recordings?.length" :items="recordings" />
    <NoRecordings v-else :failed="!!error" />
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Nagrania' })

const { data: recordings, error } = await useAsyncData('recordings', useRecordingsApi().list)
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}
</style>
