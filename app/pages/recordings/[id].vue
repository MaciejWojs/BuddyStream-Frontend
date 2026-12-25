<template>
  <WatchLayout v-if="recording" :item="recording">
    <template #video>
      <VideoPlayer v-model:time="time" :item="recording" />
    </template>

    <template #actions>
      <BaseButton variant="secondary" icon="lucide:heart" :class="{ liked }" :aria-pressed="liked" @click="like">
        Podoba mi się: {{ formatNumber(recording.likes + Number(liked)) }}
      </BaseButton>
    </template>

    <template #before-description>
      Nagranie z <NuxtTime :datetime="recording.recordedAt" locale="pl" day="numeric" month="long" year="numeric" />.
    </template>

    <template #chat>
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
const { data: recording } = await useAsyncData(`recording-${id}`, () => getRecording(id))
if (!recording.value) throw createError({ status: 404, message: 'Nie ma takiego nagrania', fatal: true })

useHead({ title: recording.value.title })
if (recording.value.description) useSeoMeta({ description: recording.value.description })

const { user } = storeToRefs(useUserStore())
const time = ref(0)
const liked = ref(false)

// The chat follows the recording.
const messages = computed(() => recording.value!.messages.filter(({ at = 0 }) => at <= time.value))

async function like() {
  if (!user.value) return navigateTo('/login')
  liked.value = !liked.value
}
</script>

<style scoped>
.liked :deep(svg) {
  color: var(--color-error-text);
}

.liked :deep(svg path) {
  fill: currentColor;
}
</style>
