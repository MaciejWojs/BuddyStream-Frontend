<template>
  <NuxtLayout>
    <EmptyState
      icon="lucide:compass"
      :title="error.status === 404 ? notFound : 'Coś poszło nie tak'"
      :text="error.status === 404 ? 'Adres może być niepełny albo nieaktualny.' : 'Spróbuj ponownie za chwilę.'"
    >
      <AppButton @click="clearError({ redirect: '/' })">Wróć na stronę główną</AppButton>
    </EmptyState>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()

// Nuxt describes an unknown address in English, our own errors say what is missing.
const notFound = error.fatal && !error.message.startsWith('Page not found') ? error.message : 'Nie ma takiej strony'
</script>
