<template>
  <BasePanel :title="$t('preferences.title')">
    <LanguageSelect class="language" />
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

<style scoped>
/* Only on a phone, where the header has no room for it. */
.language {
  display: none;
}

@media (width < 48rem), (height < 30rem) {
  .language {
    display: block;
    margin-bottom: 1rem;
  }
}
</style>
