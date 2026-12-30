<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator color="var(--color-brand)" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppSnackbar />
</template>

<script setup lang="ts">
const { localeProperties, t } = useI18n()
useHead({
  htmlAttrs: { lang: () => localeProperties.value.language },
  titleTemplate: title => (title ? `${title} – BuddyStream` : 'BuddyStream')
})
useSeoMeta({ description: () => t('app.description') })
</script>
