<template>
  <BaseFilePicker accept="image/*" :messages :upload><slot /></BaseFilePicker>
</template>

<script setup lang="ts">
defineProps<{ upload: (image: File) => Promise<unknown> }>()

const unreadable = 'Nie udało się odczytać tego zdjęcia. Wybierz plik PNG, JPEG, WebP lub GIF do 10 MB.'
const messages = {
  'alert.image.too_large': 'Ten plik jest za duży. Obraz w alercie może mieć najwyżej 2 MB.',
  'image.unreadable': unreadable,
  'image.late': 'Zdjęcie jest jeszcze przetwarzane. Odśwież stronę za chwilę.',
  422: unreadable
}
</script>
