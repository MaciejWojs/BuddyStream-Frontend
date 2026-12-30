<template>
  <BaseFilePicker accept="image/*" :messages :upload><slot /></BaseFilePicker>
</template>

<script setup lang="ts">
defineProps<{ upload: (image: File) => Promise<unknown> }>()

const messages = {
  'alert.image.too_large': 'Ten plik jest za duży. Obraz w alercie może mieć najwyżej 2 MB.',
  422: 'Nie udało się odczytać tego zdjęcia. Wybierz plik PNG, JPEG, WebP lub GIF.'
}
</script>
