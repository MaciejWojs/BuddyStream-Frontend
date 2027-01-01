<template>
  <!-- A channel without video has only a still picture. -->
  <div ref="player" class="player" :class="{ paused }" tabindex="-1">
    <video
      v-if="playbackUrl"
      ref="video"
      playsinline
      @play="onPlay"
      @pause="paused = true"
      @timeupdate="onTimeUpdate"
      @volumechange="muted = video!.muted"
    />
    <BaseAssetImage
      v-else-if="item.thumbnail_key"
      :asset-key="item.thumbnail_key"
      kind="thumbnail"
      sizes="(width < 64rem) 100vw, 70vw"
      :placeholder="item.thumbnail_placeholder"
    />

    <p v-if="failure" class="failure" role="alert">{{ failure }}</p>

    <div v-if="resumeFrom" class="resume" role="group" :aria-label="$t('player.resume')">
      <p>{{ $t('player.resume') }}</p>
      <BaseButton icon="lucide:play" @click="resume">{{
        $t('player.resumeFrom', { time: formatDuration(resumeFrom) })
      }}</BaseButton>
      <BaseButton variant="secondary" @click="play">{{ $t('player.startOver') }}</BaseButton>
    </div>

    <div class="controls">
      <input
        v-if="duration"
        :value="time"
        type="range"
        min="0"
        :max="duration"
        :aria-label="$t('player.position')"
        :aria-valuetext="$t('player.positionText', { time: formatDuration(time), duration: formatDuration(duration) })"
        @input="seek(Number(($event.target as HTMLInputElement).value))"
        :style="{ '--progress': `${(time / duration) * 100}%` }"
      />
      <div class="row">
        <BaseIconButton
          :icon="paused ? 'lucide:play' : 'lucide:pause'"
          :label="paused ? $t('player.play') : $t('player.pause')"
          :hotkey="{ keys: 'Space', label: $t('player.space') }"
          @click="togglePlay"
        />
        <BaseIconButton
          :icon="loudness ? 'lucide:volume-2' : 'lucide:volume-x'"
          :label="loudness ? $t('player.mute') : $t('player.unmute')"
          :hotkey="{ keys: 'M', label: 'M' }"
          @click="toggleSound"
        />
        <input
          v-model.number="loudness"
          class="volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          :aria-label="$t('player.volume')"
          :aria-valuetext="`${Math.round(loudness * 100)}%`"
          :style="{ '--progress': `${loudness * 100}%` }"
        />
        <span v-if="duration" class="time">{{ formatDuration(time) }} / {{ formatDuration(duration) }}</span>
        <StatusBadge v-else :live="!preview" :label="$t('player.preview')" />
        <BaseIconButton
          icon="lucide:maximize"
          :label="$t('player.fullscreen')"
          :hotkey="{ keys: 'F', label: 'F' }"
          @click="toggle"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useHotkeys } from '@tanstack/vue-hotkeys'

const SEEK_SECONDS = 5
const VOLUME_STEP = 0.05

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max)

const { item, preview } = defineProps<{
  item: Pick<StreamDetails, 'playbackUrl' | 'thumbnail_key' | 'thumbnail_placeholder'> | RecordingDetails
  /** For the streamer, who would hear themselves: starts without sound. */
  preview?: boolean
}>()

/** Second of the recording. */
const time = defineModel<number>('time', { default: 0 })

const duration = computed(() => ('durationMs' in item ? item.durationMs / 1000 : 0))
const playbackUrl = computed(() => item.playbackUrl)
const paused = ref(true)
const muted = ref(preview)
const volume = useLocalStorage('player-volume', 1, { initOnMounted: true })

const video = useTemplateRef('video')
const watched = useWatchedRecordingsStore()
/** Where the user stopped the last time, until they choose where to start. */
const resumeFrom = ref(0)
onMounted(() => {
  if ('durationMs' in item) resumeFrom.value = watched.getPosition(item.id)
})

const { player, play, failure } = useVideoPlayer(
  video,
  () => playbackUrl.value,
  !duration.value,
  () => !!resumeFrom.value
)

function resume() {
  seek(resumeFrom.value)
  play()
}

function onPlay() {
  paused.value = false
  resumeFrom.value = 0
}

function savePosition() {
  // Without an answer the old position stays.
  if ('durationMs' in item && !resumeFrom.value) watched.save(item.id, time.value, duration.value)
}
onBeforeUnmount(savePosition)
useEventListener('pagehide', savePosition)

// The events of the video then change the buttons.
function togglePlay() {
  if (paused.value) play()
  else player.value?.pause()
}

/** What can be heard. Turning the volume up also turns the sound on. */
const loudness = computed({
  get: () => (muted.value ? 0 : volume.value),
  set: value => {
    volume.value = clamp(value, 1)
    muted.value = false
  }
})
// The browser may mute the video too, and `volumechange` says so.
watch([player, volume, muted], () => {
  player.value?.setVolume(volume.value)
  player.value?.setMuted(muted.value)
})

function toggleSound() {
  // Silent after moving the slider to the left.
  if (!muted.value && !volume.value) volume.value = 0.5
  else muted.value = !muted.value
}

function seek(position: number) {
  time.value = position
  player.value?.seekTo(position)
}

function onTimeUpdate() {
  time.value = Math.min(player.value?.getPosition() ?? 0, duration.value)
}

const root = useTemplateRef('player')
// Safari on iPhone has it only for the video itself.
const { toggle } = useFullscreen(computed(() => (root.value?.requestFullscreen ? root.value : video.value)))

const skip = (seconds: number) => seek(clamp(time.value + seconds, duration.value))
// Up and down only when the focus is in the player, because elsewhere they scroll the page.
useHotkeys(
  () => [
    { hotkey: 'Space', callback: togglePlay, options: { requireReset: true } },
    { hotkey: 'M', callback: toggleSound, options: { requireReset: true } },
    { hotkey: 'F', callback: toggle, options: { requireReset: true } },
    { hotkey: 'ArrowLeft', callback: () => skip(-SEEK_SECONDS), options: { enabled: !!duration.value } },
    { hotkey: 'ArrowRight', callback: () => skip(SEEK_SECONDS), options: { enabled: !!duration.value } },
    { hotkey: 'ArrowUp', callback: () => (loudness.value += VOLUME_STEP), options: { target: root } },
    { hotkey: 'ArrowDown', callback: () => (loudness.value -= VOLUME_STEP), options: { target: root } }
  ],
  // The sliders and the fields keep their own keys.
  { ignoreInputs: true }
)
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

.player:focus {
  outline: none;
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

.resume {
  position: absolute;
  inset: 0;
  display: flex;
  flex-wrap: wrap;
  place-content: center;
  gap: 0.75rem;
  background: rgb(0 0 0 / 60%);
}

.resume > p {
  width: 100%;
  font-weight: 600;
  text-align: center;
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

.volume {
  width: 5rem;
  margin-right: 0.5rem;
}

/* Phones have buttons for the volume, and iOS ignores the slider. */
@media (hover: none) {
  .controls {
    padding-top: 1.25rem;
  }

  input {
    height: 2.75rem;
  }

  .volume {
    display: none;
  }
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
