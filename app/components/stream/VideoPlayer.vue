<template>
  <!-- Sample streams and recordings are a still picture with working controls. -->
  <div ref="player" class="player" :class="{ paused }">
    <video
      v-if="playbackUrl"
      ref="video"
      playsinline
      @play="paused = false"
      @pause="paused = true"
      @timeupdate="onTimeUpdate"
      @volumechange="muted = video!.muted"
    />
    <BaseAssetImage
      v-else-if="item.thumbnail_key"
      :asset-key="item.thumbnail_key"
      :placeholder="item.thumbnail_placeholder"
    />

    <p v-if="failure" class="failure" role="alert">{{ failure }}</p>

    <div class="controls">
      <input
        v-if="duration"
        :value="time"
        type="range"
        min="0"
        :max="duration"
        aria-label="Pozycja w nagraniu"
        :aria-valuetext="`${formatDuration(time)} z ${formatDuration(duration)}`"
        @input="seek"
        :style="{ '--progress': `${(time / duration) * 100}%` }"
      />
      <div class="row">
        <BaseIconButton
          :icon="paused ? 'lucide:play' : 'lucide:pause'"
          :label="paused ? 'Odtwórz' : 'Wstrzymaj'"
          @click="togglePlay"
        />
        <BaseIconButton
          :icon="muted ? 'lucide:volume-x' : 'lucide:volume-2'"
          :label="muted ? 'Włącz dźwięk' : 'Wycisz'"
          @click="toggleSound"
        />
        <span v-if="duration" class="time">{{ formatDuration(time) }} / {{ formatDuration(duration) }}</span>
        <StatusBadge v-else live />
        <select v-if="!playbackUrl" v-model="quality" aria-label="Jakość obrazu">
          <option v-for="option in ['1080p', '720p', '480p']" :key="option">{{ option }}</option>
        </select>
        <BaseIconButton icon="lucide:maximize" label="Pełny ekran" @click="toggle" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { item } = defineProps<{ item: StreamDetails | RecordingDetails }>()

/** Second of the recording. */
const time = defineModel<number>('time', { default: 0 })

const duration = computed(() => ('durationMs' in item ? item.durationMs / 1000 : 0))
const playbackUrl = computed(() => item.playbackUrl)
const paused = ref(!!playbackUrl.value)
const muted = ref(false)
const quality = ref('1080p')

const video = useTemplateRef('video')
const { player, play, failure } = useVideoPlayer(video, () => playbackUrl.value, !duration.value)

// The events of the video then change the buttons.
function togglePlay() {
  if (!playbackUrl.value) paused.value = !paused.value
  else if (paused.value) play()
  else player.value?.pause()
}

function toggleSound() {
  if (playbackUrl.value) player.value?.setMuted(!muted.value)
  else muted.value = !muted.value
}

function seek(event: Event) {
  const position = Number((event.target as HTMLInputElement).value)
  time.value = position
  player.value?.seekTo(position)
}

function onTimeUpdate() {
  time.value = Math.min(player.value?.getPosition() ?? 0, duration.value)
}

const { toggle } = useFullscreen(useTemplateRef('player'))

useIntervalFn(() => {
  if (duration.value && !playbackUrl.value && !paused.value) time.value = Math.min(time.value + 1, duration.value)
}, 1000)
</script>

<style scoped>
.player {
  position: relative;
  /* Otherwise the limit of the height narrows it too. */
  width: 100%;
  aspect-ratio: 16 / 9;
  max-height: 72vh;
  overflow: hidden;
  background: #000;
  color: #fff;
}

.player:fullscreen {
  max-height: none;
}

.player > img {
  background-color: #000;
  object-fit: contain;
}

.player > video {
  display: block;
  width: 100%;
  height: 100%;
}

.failure {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}

.controls {
  position: absolute;
  inset: auto 0 0;
  padding: 3rem 1rem 0.75rem;
  background: linear-gradient(transparent, rgb(0 0 0 / 80%));
}

.row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.row > :deep(button:hover) {
  background: rgb(255 255 255 / 20%);
}

.player :focus-visible {
  outline-color: #fff;
}

.time,
.badge {
  margin-right: auto;
}

.time {
  margin-left: 0.5rem;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}

select {
  height: 2.75rem;
  padding: 0 0.5rem;
  border: 0;
  border-radius: var(--radius);
  background: none;
  color: inherit;
  font: 600 0.875rem var(--font-body);
  cursor: pointer;
}

option {
  background: var(--color-surface);
  color: var(--color-text);
}

input {
  width: 100%;
  height: 1rem;
  margin: 0;
  appearance: none;
  background: linear-gradient(to right, var(--color-brand) var(--progress), rgb(255 255 255 / 45%) 0) center / 100%
    0.25rem no-repeat;
  cursor: pointer;
}

input::-webkit-slider-thumb {
  width: 0.875rem;
  height: 0.875rem;
  appearance: none;
  border-radius: 50%;
  background: var(--color-brand);
}

input::-moz-range-thumb {
  width: 0.875rem;
  height: 0.875rem;
  border: 0;
  border-radius: 50%;
  background: var(--color-brand);
}
</style>
