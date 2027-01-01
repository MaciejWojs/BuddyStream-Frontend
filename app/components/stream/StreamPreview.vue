<template>
  <div class="preview" aria-hidden="true">
    <video ref="video" :class="{ playing }" muted playsinline @playing="playing = true" />
    <ViewerCount class="count" :count="stream.viewers" />
  </div>
</template>

<script setup lang="ts">
/** A live stream playing without sound over its thumbnail. */
const { stream } = defineProps<{ stream: Pick<LiveStream, 'id' | 'viewers'> }>()

const video = useTemplateRef('video')
const url = ref<string | null>(null)
/** Until then the thumbnail shows through. */
const playing = ref(false)

const { player, play } = useVideoPlayer(video, () => url.value, true)
watch(player, player => player?.setMuted(true))

const { get } = useStreamsApi()
onMounted(async () => {
  try {
    url.value = (await get(stream.id)).playbackUrl
    play()
  } catch {
    // The thumbnail is enough.
  }
})
</script>

<style scoped>
.preview,
video {
  position: absolute;
  inset: 0;
}

.preview {
  display: grid;
  place-items: center;
}

video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.2s;
}

.playing {
  opacity: 1;
}

.preview::after {
  position: absolute;
  inset: 0;
  background: rgb(0 0 0 / 50%);
  content: '';
}

.count {
  z-index: 1;
  color: #fff;
  font-size: 1.25rem;
}
</style>
