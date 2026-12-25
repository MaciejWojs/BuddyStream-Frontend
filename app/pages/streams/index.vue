<template>
  <div>
    <h1>Na żywo teraz</h1>
    <StreamGrid v-if="streams.length" :items="streams" />
    <BaseEmptyState
      v-else
      icon="lucide:radio"
      :title="failed ? 'Nie udało się pobrać transmisji' : 'Nikt teraz nie nadaje'"
      :text="failed ? 'Spróbujemy ponownie za chwilę.' : 'Zajrzyj później albo obejrzyj nagrania.'"
    />
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Na żywo teraz' })

const { items: streams, failed } = storeToRefs(useLiveStreamsStore())
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}
</style>
