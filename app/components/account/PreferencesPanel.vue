<template>
  <BasePanel :title="$t('preferences.title')">
    <BaseCheckboxes :options :values="settings" :save="change" />
  </BasePanel>
</template>

<script setup lang="ts">
const { change } = useSettingsStore()
const { settings } = storeToRefs(useSettingsStore())

const { t } = useI18n()
const options = computed(() =>
  (['notifiesStreams', 'chatTimes', 'chatLarge'] as const).map(name => ({
    name,
    label: t(`preferences.${name}`),
    text: t(`preferences.${name}Text`)
  }))
)
</script>
