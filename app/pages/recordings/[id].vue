<template>
  <WatchLayout v-if="recording" :item="recording">
    <template #video>
      <VideoPlayer v-model:time="time" :item="recording" />
    </template>

    <template #before-description>
      Nagranie z <NuxtTime :datetime="recording.startedAt" locale="pl" day="numeric" month="long" year="numeric" />.
    </template>

    <template v-if="recording.messages" #chat>
      <ChatPanel
        title="Zapis czatu"
        :messages="messages"
        status="joined"
        closed-note="Czat był otwarty podczas transmisji. Tu możesz go tylko czytać."
      />
    </template>
  </WatchLayout>
</template>

<script setup lang="ts">
definePageMeta({ compactNav: true, key: route => route.fullPath })

const id = useRoute().params.id as string
const getRecording = useRecording()
const { data: recording, error } = await useAsyncData(`recording-${id}`, () => getRecording(id))
if (!recording.value) {
  // 422 is an address that is not an identifier.
  const failed = error.value && ![404, 422].includes(error.value.status!)
  throw createError({
    status: failed ? 500 : 404,
    message: failed ? 'Nie udało się pobrać nagrania' : 'Nie ma takiego nagrania',
    fatal: true
  })
}

useHead({ title: recording.value.title })
if (recording.value.description) useSeoMeta({ description: recording.value.description })

const time = ref(0)

// The chat follows the recording.
const messages = computed(() => recording.value!.messages!.filter(({ at = 0 }) => at <= time.value))
</script>
