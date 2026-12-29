<template>
  <div class="results">
    <h1>{{ query ? `Wyniki dla „${query}”` : 'Szukaj' }}</h1>

    <BaseEmptyState v-if="error" icon="lucide:search" title="Nie udało się wyszukać" text="Serwer nie odpowiedział.">
      <BaseButton :pending @click="refresh()">Spróbuj ponownie</BaseButton>
    </BaseEmptyState>
    <BaseEmptyState
      v-else-if="empty"
      icon="lucide:search"
      :title="query ? 'Nic nie pasuje' : 'Czego szukasz?'"
      text="Wpisz nazwę nadawcy albo słowo z tytułu transmisji."
    />
    <template v-else-if="results">
      <ChannelList v-if="results.channels.length" title="Kanały" :channels="results.channels" />
      <StreamGrid v-if="results.streams.length" title="Na żywo" :items="results.streams" />
      <StreamGrid v-if="results.recordings.length" title="Nagrania" :items="results.recordings" />
    </template>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Szukaj' })

const route = useRoute()
const query = computed(() => String(route.query.q ?? '').trim())

const search = useSearch()
const {
  data: results,
  error,
  pending,
  refresh
} = await useAsyncData('search', async () => (query.value ? search(query.value) : null), { watch: [query] })
const empty = computed(() => !results.value || Object.values(results.value).every(items => !items.length))
</script>

<style scoped>
.results {
  display: grid;
  gap: 2rem;
}

h1 {
  overflow-wrap: anywhere;
}
</style>
