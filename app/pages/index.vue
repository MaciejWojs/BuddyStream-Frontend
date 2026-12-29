<template>
  <div class="home">
    <h1 class="visually-hidden">Strona główna</h1>

    <FeaturedStream v-if="featured" :stream="featured" action="Oglądaj z innymi">
      <UserLink :owner="featured.owner">
        <ViewerCount :count="featured.viewers" />
      </UserLink>
      <p class="title">{{ featured.title }}</p>
      <p class="description">{{ featured.description }}</p>
    </FeaturedStream>
    <BaseEmptyState
      v-else
      icon="lucide:radio"
      :title="failed ? 'Nie udało się pobrać transmisji' : 'Nikt teraz nie nadaje'"
      :text="
        failed
          ? 'Spróbujemy ponownie za chwilę.'
          : 'Gdy ktoś zacznie, zobaczysz tu obraz i czat. Możesz też zacząć jako pierwszy.'
      "
    >
      <BaseButton to="/studio" icon="lucide:radio">Rozpocznij transmisję</BaseButton>
    </BaseEmptyState>

    <StreamGrid v-if="others.length" title="Na żywo teraz" :items="others.slice(0, 8)" more="/streams" />

    <StreamGrid v-if="recordings?.length" title="Nowe nagrania" :items="recordings.slice(0, 4)" more="/recordings" />
    <NoRecordings v-else :failed="!!error" />
  </div>
</template>

<script setup lang="ts">
const { items: streams, failed } = storeToRefs(useLiveStreamsStore())
const { data: recordings, error } = await useAsyncData('recordings', useRecordingsApi().list)

const featured = computed(() => streams.value[0])
const others = computed(() => streams.value.slice(1))
</script>

<style scoped>
.home {
  display: grid;
  gap: 2.5rem;
}

.title {
  font: 700 1.75rem/1.21 var(--font-heading);
  overflow-wrap: anywhere;
}

.description {
  color: var(--color-text-muted);
}
</style>
