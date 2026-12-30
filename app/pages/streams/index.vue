<template>
  <div>
    <h1>{{ $t('common.liveNow') }}</h1>
    <StreamGrid v-if="streams.length" :items="streams" />
    <BaseEmptyState
      v-else
      icon="lucide:radio"
      :title="failed ? $t('streams.failed') : $t('streams.nobody')"
      :text="failed ? $t('streams.failedText') : $t('streams.nobodyText')"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('common.liveNow') })

const { items: streams, failed } = storeToRefs(useLiveStreamsStore())
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}
</style>
