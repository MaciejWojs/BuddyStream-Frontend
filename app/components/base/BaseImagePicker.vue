<template>
  <div>
    <BaseButton variant="secondary" icon="lucide:upload" :pending @click="open()">
      <slot />
    </BaseButton>
    <p class="failure" role="alert">{{ failure }}</p>
  </div>
</template>

<script setup lang="ts">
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
    failure.value = describeApiError(
      error,
      {
        'alert.image.too_large': 'Ten plik jest za duży. Obraz w alercie może mieć najwyżej 2 MB.',
        422: 'Nie udało się odczytać tego zdjęcia. Wybierz plik PNG, JPEG, WebP lub GIF.'
      },
      'Nie udało się wgrać zdjęcia. Spróbuj ponownie za chwilę.'
    )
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
