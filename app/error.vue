<template>
  <NuxtLayout>
    <BaseEmptyState
      icon="lucide:compass"
      heading="h1"
      :title
      :text="error.status === 404 ? $t('errors.notFoundText') : $t('errors.later')"
    >
      <BaseButton @click="clearError({ redirect: '/' })">{{ $t('errors.backHome') }}</BaseButton>
    </BaseEmptyState>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()
const { t } = useI18n()

// Nuxt describes an unknown address in English, our own errors say what is missing.
const notFound = error.fatal && !error.message.startsWith('Page not found') ? error.message : t('errors.notFound')
const title = error.status === 404 ? notFound : t('errors.title')
useHead({ title })
</script>
