<template>
  <BaseEmptyState
    icon="lucide:film"
    :title="failed ? 'Nie udało się pobrać nagrań' : 'Nie ma jeszcze nagrań'"
    :text="failed ? 'Odśwież stronę za chwilę.' : 'Nagranie pojawia się po zakończonej transmisji.'"
  />
</template>

<script setup lang="ts">
defineProps<{ failed?: boolean }>()
</script>
