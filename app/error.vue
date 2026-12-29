<template>
  <NuxtLayout>
    <BaseEmptyState
      icon="lucide:compass"
      heading="h1"
      :title
      :text="error.status === 404 ? 'Adres może być niepełny albo nieaktualny.' : 'Spróbuj ponownie za chwilę.'"
    >
      <BaseButton @click="clearError({ redirect: '/' })">Wróć na stronę główną</BaseButton>
    </BaseEmptyState>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()

// Nuxt describes an unknown address in English, our own errors say what is missing.
const notFound = error.fatal && !error.message.startsWith('Page not found') ? error.message : 'Nie ma takiej strony'
const title = error.status === 404 ? notFound : 'Coś poszło nie tak'
useHead({ title })
</script>
