<template>
  <div class="image">
    <img v-if="imageKey" :src="`${assetsBase}/${imageFile(imageKey, 256)}`" alt="Obraz w alercie" />
    <BaseImagePicker :upload>{{ imageKey ? 'Zmień obraz' : 'Dodaj obraz lub GIF' }}</BaseImagePicker>
    <BaseButton v-if="imageKey" variant="outline" icon="lucide:trash-2" :pending @click="remove">Usuń obraz</BaseButton>
  </div>
</template>

<script setup lang="ts">
/** The image of one kind of alerts, saved as soon as it is chosen. */
const { alert } = defineProps<{ alert: Alert }>()

const { assetsBase } = useRuntimeConfig().public
const alerts = useAlertsApi()
const uploadImage = useImageUpload()
const snackbar = useSnackbar()
const imageKey = ref(alert.image_key)
const pending = ref(false)

async function upload(image: File) {
  const { key } = await uploadImage({ kind: 'alert', alert: alert.kind }, () => alerts.changeImage(alert.kind, image))
  imageKey.value = key
}

async function remove() {
  pending.value = true
  try {
    await alerts.removeImage(alert.kind)
    imageKey.value = null
  } catch {
    snackbar.show('Nie udało się usunąć obrazu. Spróbuj ponownie za chwilę.')
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
.image {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

img {
  max-width: 8rem;
  max-height: 5rem;
  border-radius: 0.5rem;
}
</style>
