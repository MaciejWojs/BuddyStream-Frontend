<template>
  <BasePanel :title="$t('publishing.title')">
    <p v-if="error" role="alert">{{ $t('publishing.failed') }}</p>
    <BaseCheckboxes v-else :options :values="publishing" :disabled="pending" :save />
  </BasePanel>
</template>

<script setup lang="ts">
const { publishing, error, pending, change } = usePublishing()

const { t } = useI18n()
const options = computed(() =>
  (['streams', 'recordings'] as const).map(name => ({
    name,
    label: t(`publishing.${name}`),
    text: t(`publishing.${name}Text`)
  }))
)
const save = (name: keyof Publishing, checked: boolean) => change({ ...publishing.value, [name]: checked })
</script>

<style scoped>
p {
  color: var(--color-error-text);
  font-size: 0.875rem;
}
</style>
