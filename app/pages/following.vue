<template>
  <div class="following">
    <h1>Obserwowani</h1>

    <BaseEmptyState
      v-if="!items.length"
      icon="lucide:users"
      title="Nikogo jeszcze nie obserwujesz"
      text="Kanały, które zaobserwujesz, znajdziesz w tym miejscu."
    >
      <BaseButton to="/streams">Zobacz, kto nadaje</BaseButton>
    </BaseEmptyState>

    <StreamGrid v-if="live.length" title="Na żywo teraz" :items="live" />

    <ChannelList v-if="items.length" title="Wszystkie kanały" :channels="items" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
useHead({ title: 'Obserwowani' })

const { items, ids } = storeToRefs(useFollowingStore())
const { data: streams } = await useAsyncData('streams', useStreams())

const live = computed(() => streams.value?.filter(({ owner }) => ids.value.includes(owner.id)) ?? [])
</script>

<style scoped>
.following {
  display: grid;
  gap: 2rem;
}
</style>
