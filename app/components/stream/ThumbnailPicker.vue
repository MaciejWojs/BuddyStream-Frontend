<template>
  <div>
    <BaseImagePicker ref="picker" :upload="send"><slot /></BaseImagePicker>
    <p class="hint">{{ $t('studio.dropHint') }}</p>
    <div v-if="isOverDropZone" class="over" aria-hidden="true">{{ $t('studio.drop') }}</div>
  </div>
</template>

<script setup lang="ts">
/** Takes a picture dropped anywhere on the page, which the browser would otherwise open instead of the studio. */
const { upload } = defineProps<{ upload: (image: File) => Promise<unknown> }>()

const picker = useTemplateRef('picker')
const { isOverDropZone } = useDropZone(() => document, {
  multiple: false,
  // Text can still be dragged into the fields.
  checkValidity: items => [...items].every(({ kind }) => kind === 'file'),
  onDrop: files => picker.value?.send(files?.[0])
})

async function send(image: File) {
  // The window for choosing a file offers only pictures, but anything can be dropped.
  if (!image.type.startsWith('image/')) throw createError({ data: { code: 'image.unreadable' } })
  await upload(image)
}
</script>

<style scoped>
.hint {
  margin-top: 0.5rem;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.over {
  position: fixed;
  z-index: 3;
  inset: 1rem;
  display: grid;
  place-items: center;
  border: 3px dashed var(--color-brand);
  border-radius: 1rem;
  background: color-mix(in srgb, var(--color-background) 85%, transparent);
  font: 700 1.5rem var(--font-heading);
  pointer-events: none;
}

/* Nothing to drag a file with. */
@media (hover: none) {
  .hint {
    display: none;
  }
}
</style>
