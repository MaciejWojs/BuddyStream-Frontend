<template>
  <div class="image">
    <img v-if="imageKey" :src="`${assetsBase}/${imageFile(imageKey, 256)}`" :alt="$t('alerts.image')" />
    <BaseImagePicker :upload>{{ imageKey ? $t('alerts.changeImage') : $t('alerts.addImage') }}</BaseImagePicker>
    <BaseButton v-if="imageKey" variant="outline" icon="lucide:trash-2" @click="remove">{{
      $t('alerts.removeImage')
    }}</BaseButton>
  </div>
</template>

<script setup lang="ts">
/** The image of one kind of alerts, saved as soon as it is chosen. */
const { alert } = defineProps<{ alert: Alert }>()

const { t } = useI18n()
const { assetsBase } = useRuntimeConfig().public
const alerts = useAlertsApi()
const uploadImage = useImageUpload()
const snackbar = useSnackbar()
const imageKey = ref(alert.image_key)

async function upload(image: File) {
  const { key } = await uploadImage({ kind: 'alert', alert: alert.kind }, () => alerts.changeImage(alert.kind, image))
  imageKey.value = key
}

async function remove() {
  const removed = imageKey.value
  imageKey.value = null
  await snackbar.announce(t('alerts.imageRemoved'), alerts.removeImage(alert.kind), {
    describe: () => {
      imageKey.value = removed
      return t('alerts.removeImageFailed')
    }
  })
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
