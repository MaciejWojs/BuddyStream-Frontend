<template>
  <div>
    <h1>Obserwowani</h1>
    <EmptyState
      icon="lucide:users"
      title="Nikogo jeszcze nie obserwujesz"
      text="Kanały, które zaobserwujesz, znajdziesz w tym miejscu."
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
useHead({ title: 'Obserwowani' })
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}
</style>
