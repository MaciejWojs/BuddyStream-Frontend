<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
useHead({ titleTemplate: title => (title ? `${title} – BuddyStream` : 'BuddyStream') })
</script>
