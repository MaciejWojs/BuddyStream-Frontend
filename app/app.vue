<template>
  <NuxtRouteAnnouncer />
  <NuxtLoadingIndicator color="var(--color-brand)" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppSnackbar />
</template>

<script setup lang="ts">
useHead({ titleTemplate: title => (title ? `${title} – BuddyStream` : 'BuddyStream') })
useSeoMeta({ description: 'Oglądaj transmisje na żywo, rozmawiaj na czacie i nadawaj na własnym kanale.' })
</script>
