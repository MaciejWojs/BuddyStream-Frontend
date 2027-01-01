<template>
  <div class="results">
    <h1>{{ query ? $t('search.results', { query }) : $t('common.search') }}</h1>

    <BaseEmptyState v-if="error" icon="lucide:search" :title="$t('search.failed')" :text="$t('search.failedText')">
      <BaseButton :pending @click="refresh()">{{ $t('search.retry') }}</BaseButton>
    </BaseEmptyState>
    <BaseEmptyState
      v-else-if="empty"
      icon="lucide:search"
      :title="query ? $t('search.nothing') : $t('search.what')"
      :text="$t('search.hint')"
    />
    <template v-else-if="results">
      <ChannelList v-if="results.channels.length" :title="$t('search.channels')" :channels="results.channels" />
      <StreamGrid v-if="results.streams.length" :title="$t('common.live')" :items="results.streams" />
      <StreamGrid v-if="results.recordings.length" :title="$t('common.recordings')" :items="results.recordings" />
    </template>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('common.search') })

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
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
}

h1 {
  overflow-wrap: anywhere;
}
</style>
