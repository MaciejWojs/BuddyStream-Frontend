<template>
  <dialog ref="dialog" aria-labelledby="cropper-title" closedby="any" @close="finish(null)">
    <h2 id="cropper-title">{{ $t('cropper.title') }}</h2>
    <p id="cropper-hint">{{ $t('cropper.hint') }}</p>
    <div class="frame">
      <canvas
        ref="canvas"
        :width="SIZE"
        :height="SIZE"
        tabindex="0"
        role="img"
        :aria-label="$t('settings.picture')"
        aria-describedby="cropper-hint"
        @wheel.prevent="zoom = clamp(zoom - $event.deltaY / 500, 1, MAX_ZOOM)"
        @keydown.left.prevent="move(-STEP, 0)"
        @keydown.right.prevent="move(STEP, 0)"
        @keydown.up.prevent="move(0, -STEP)"
        @keydown.down.prevent="move(0, STEP)"
      />
    </div>
    <div class="tools">
      <label>
        {{ $t('cropper.zoom') }}
        <input v-model.number="zoom" type="range" min="1" :max="MAX_ZOOM" step="0.01" />
      </label>
      <BaseIconButton icon="lucide:rotate-cw" :label="$t('cropper.rotate')" @click="rotate" />
    </div>
    <div class="actions">
      <BaseButton variant="outline" @click="dialog?.close()">{{ $t('common.cancel') }}</BaseButton>
      <BaseButton @click="save">{{ $t('common.save') }}</BaseButton>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { clamp } from '@vueuse/core'

/** The largest picture that the backend keeps. */
const SIZE = Math.max(...imageWidths.avatar)
const MAX_ZOOM = 4
/** Of the frame, for one press of an arrow. */
const STEP = 0.02

const dialog = useTemplateRef('dialog')
const canvas = useTemplateRef('canvas')
const image = shallowRef<ImageBitmap>()
/** At 1 the shorter side fills the frame. */
const zoom = ref(1)
const quarterTurns = ref(0)
/** Of the middle of the image from the middle of the frame. The frame has the size of 1. */
const offset = ref({ x: 0, y: 0 })

const scale = computed(() => (image.value ? zoom.value / Math.min(image.value.width, image.value.height) : 0))

/** The image always covers the whole frame. */
function place(x: number, y: number) {
  const { width, height } = image.value!
  const [across, down] = quarterTurns.value % 2 ? [height, width] : [width, height]
  const limit = (side: number) => Math.max((side * scale.value - 1) / 2, 0)
  offset.value = { x: clamp(x, -limit(across), limit(across)), y: clamp(y, -limit(down), limit(down)) }
}

const move = (x: number, y: number) => place(offset.value.x + x, offset.value.y + y)

function rotate() {
  quarterTurns.value++
  place(-offset.value.y, offset.value.x)
}

// What is in the middle stays there.
watch(zoom, (now, before) => place((offset.value.x * now) / before, (offset.value.y * now) / before))

let last: PointerEvent
useDraggable(canvas, {
  onStart: (_, event) => {
    if (!event.isPrimary) return false
    last = event
  },
  onMove: (_, event) => {
    if (!event.isPrimary) return
    const { width } = canvas.value!.getBoundingClientRect()
    move((event.clientX - last.clientX) / width, (event.clientY - last.clientY) / width)
    last = event
  }
})

watchEffect(
  () => {
    const context = canvas.value?.getContext('2d')
    if (!context || !image.value) return
    context.reset()
    context.imageSmoothingQuality = 'high'
    context.translate((0.5 + offset.value.x) * SIZE, (0.5 + offset.value.y) * SIZE)
    context.rotate((quarterTurns.value * Math.PI) / 2)
    context.scale(scale.value * SIZE, scale.value * SIZE)
    context.drawImage(image.value, -image.value.width / 2, -image.value.height / 2)
  },
  { flush: 'post' }
)

let finish = (_: File | null) => {}

/** Lets the user choose a part of the picture. Returns `null` when they change their mind. */
async function crop(file: File) {
  const opened = await createImageBitmap(file).catch(() => {
    throw createError({ data: { code: 'image.unreadable' } })
  })
  image.value = opened
  zoom.value = 1
  quarterTurns.value = 0
  offset.value = { x: 0, y: 0 }
  dialog.value?.showModal()

  const { promise, resolve } = Promise.withResolvers<File | null>()
  finish = resolve
  const cropped = await promise
  image.value = undefined
  opened.close()
  return cropped
}

function save() {
  canvas.value?.toBlob(blob => {
    finish(blob && new File([blob], 'avatar.png', { type: blob.type }))
    dialog.value?.close()
  })
}

defineExpose({ crop })
</script>

<style scoped>
dialog {
  width: 24rem;
  padding: 1.5rem;
  border: 1px solid var(--color-line);
  border-radius: 1rem;
  background: var(--color-surface);
  color: var(--color-text);
}

dialog::backdrop {
  background: rgb(0 0 0 / 60%);
}

p {
  margin: 0.5rem 0 1rem;
  color: var(--color-text-muted);
}

.frame {
  position: relative;
  /* On a phone on its side the buttons have to fit too. */
  width: min(100%, max(8rem, 100dvh - 20rem));
  margin: 0 auto;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--color-raised);
}

/* Everywhere the picture is round. */
.frame::after {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: 0 0 0 10rem rgb(0 0 0 / 55%);
  content: '';
  pointer-events: none;
}

canvas {
  display: block;
  width: 100%;
  cursor: move;
  touch-action: none;
}

canvas:focus-visible {
  outline-offset: -2px;
}

.tools {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.75rem 0 1.25rem;
}

label {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
}

input {
  flex: 1;
  min-width: 0;
  height: 2.75rem;
  margin: 0;
  accent-color: var(--color-brand);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

/* A phone on its side has no room for the hint, which screen readers still read. */
@media (height < 30rem) {
  dialog {
    padding: 1rem;
  }

  p {
    display: none;
  }

  .frame {
    margin-top: 0.5rem;
  }

  .tools {
    margin: 0.25rem 0;
  }
}
</style>
