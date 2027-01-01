<template>
  <WatchLayout v-if="recording" :item="recording">
    <template #video>
      <VideoPlayer :item="recording" />
    </template>

    <template #before-description>
      <i18n-t keypath="recording.date" tag="span" scope="global">
        <template #date>
          <NuxtTime :datetime="recording.startedAt" :locale="getLanguage()" day="numeric" month="long" year="numeric" />
        </template>
      </i18n-t>
    </template>
  </WatchLayout>
</template>

<script setup lang="ts">
definePageMeta({ compactNav: true, immersive: true, key: route => route.fullPath })
const { t } = useI18n()

const id = useRoute().params.id as string
const recordings = useRecordingsApi()
const { data: recording, error } = await useAsyncData(`recording-${id}`, () => recordings.get(id))
if (!recording.value) {
  // 422 is an address that is not an identifier.
  const failed = error.value && ![404, 422].includes(error.value.status!)
  throw createError({
    status: failed ? 500 : 404,
    message: failed ? t('recording.failed') : t('recording.notFound'),
    fatal: true
  })
}

useHead({ title: recording.value.title })
if (recording.value.description) useSeoMeta({ description: recording.value.description })
</script>
