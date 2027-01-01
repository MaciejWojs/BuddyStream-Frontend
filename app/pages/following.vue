<template>
  <div class="following">
    <h1>{{ $t('common.following') }}</h1>

    <BaseEmptyState
      v-if="!items.length"
      icon="lucide:users"
      :title="$t('following.none')"
      :text="$t('following.noneText')"
    >
      <BaseButton to="/streams">{{ $t('following.seeLive') }}</BaseButton>
    </BaseEmptyState>

    <StreamGrid v-if="live.length" :title="$t('common.liveNow')" :items="live" />

    <ChannelList v-if="items.length" :title="$t('following.all')" :channels="items" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { t } = useI18n()
useHead({ title: () => t('common.following') })

const { items, ids } = storeToRefs(useFollowingStore())
const { items: streams } = storeToRefs(useLiveStreamsStore())

const live = computed(() => streams.value.filter(({ owner }) => ids.value.includes(owner.id)))
</script>

<style scoped>
.following {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
}
</style>
