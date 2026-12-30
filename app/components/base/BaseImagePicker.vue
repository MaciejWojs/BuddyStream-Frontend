<template>
  <BaseFilePicker accept="image/*" :messages :upload><slot /></BaseFilePicker>
</template>

<script setup lang="ts">
defineProps<{ upload: (image: File) => Promise<unknown> }>()

const { t } = useI18n()
const messages = computed(() => ({
  'alert.image.too_large': t('image.alertTooLarge'),
  'image.unreadable': t('image.unreadable'),
  'image.late': t('image.late'),
  422: t('image.unreadable')
}))
</script>
