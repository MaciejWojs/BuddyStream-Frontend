<template>
  <div>
    <h1>Na żywo teraz</h1>
    <StreamGrid v-if="streams?.length" :items="streams" />
    <BaseEmptyState
      v-else
      icon="lucide:radio"
      title="Nikt teraz nie nadaje"
      text="Zajrzyj później albo obejrzyj nagrania."
    />
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Na żywo teraz' })

const { data: streams } = await useAsyncData('streams', useStreams())
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}
</style>
