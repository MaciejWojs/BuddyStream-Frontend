<template>
  <div class="page">
    <h1>{{ $t('ownRecordings.title') }}</h1>
    <p>{{ $t('ownRecordings.text') }}</p>
    <OwnRecording
      v-for="item in items"
      :key="item.id"
      :item
      :change="isPublic => change(item.id, isPublic)"
      :remove="() => remove(item.id)"
    />
    <NoRecordings v-if="!items?.length" :failed="!!error" :text="$t('ownRecordings.noneText')" />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
const { t } = useI18n()
useHead({ title: () => t('ownRecordings.title') })

const { items, error, change, remove } = useOwnRecordings()
</script>

<style scoped>
.page {
  display: grid;
  gap: 1rem;
}

p {
  color: var(--color-text-muted);
}
</style>
