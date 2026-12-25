<template>
  <div>
    <BaseButton variant="secondary" icon="lucide:upload" :pending @click="open()">
      <slot />
    </BaseButton>
    <p class="failure" role="alert">{{ failure }}</p>
  </div>
</template>

<script setup lang="ts">
import type { FetchError } from 'ofetch'

/** A button that asks for an image and passes it to `upload`. */
const { upload } = defineProps<{ upload: (image: File) => Promise<unknown> }>()

const { open, onChange } = useFileDialog({ accept: 'image/*', multiple: false, reset: true })
const pending = ref(false)
const failure = ref('')

onChange(async files => {
  const image = files?.[0]
  if (!image) return

  failure.value = ''
  pending.value = true
  try {
    await upload(image)
  } catch (error) {
    failure.value =
      (error as FetchError).status === 422
        ? 'Nie udało się odczytać tego zdjęcia. Wybierz plik PNG, JPEG lub WebP.'
        : 'Nie udało się wgrać zdjęcia. Spróbuj ponownie za chwilę.'
  } finally {
    pending.value = false
  }
})
</script>

<style scoped>
.failure {
  margin-top: 0.5rem;
  color: var(--color-error-text);
  font-size: 0.8125rem;
}

.failure:empty {
  display: none;
}
</style>
