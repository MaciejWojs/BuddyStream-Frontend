<template>
  <div class="home">
    <h1 class="visually-hidden">{{ $t('home.title') }}</h1>

    <FollowedLive />

    <FeaturedStream v-if="featured" :stream="featured" :action="$t('home.watch')">
      <UserLink :owner="featured.owner">
        <ViewerCount :count="featured.viewers" />
      </UserLink>
      <p class="title">{{ featured.title }}</p>
      <p class="description">{{ featured.description }}</p>
    </FeaturedStream>
    <BaseEmptyState
      v-else
      icon="lucide:radio"
      :title="failed ? $t('streams.failed') : $t('streams.nobody')"
      :text="failed ? $t('streams.failedText') : $t('home.startText')"
    >
      <BaseButton to="/studio" icon="lucide:radio">{{ $t('home.start') }}</BaseButton>
    </BaseEmptyState>

    <StreamGrid v-if="others.length" :title="$t('common.liveNow')" :items="others.slice(0, 8)" more="/streams" />

    <StreamGrid
      v-if="recordings?.length"
      :title="$t('home.newRecordings')"
      :items="recordings.slice(0, 4)"
      more="/recordings"
    />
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
  grid-template-columns: minmax(0, 1fr);
  gap: 2.5rem;
}

.title {
  font: 700 1.75rem/1.21 var(--font-heading);
  overflow-wrap: anywhere;
}

.description {
  color: var(--color-text-muted);
}

@media (width < 48rem), (height < 30rem) {
  .home {
    gap: 1.5rem;
  }

  .title {
    font-size: 1.25rem;
  }
}
</style>
