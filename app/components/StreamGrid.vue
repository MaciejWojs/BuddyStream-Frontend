<template>
  <section>
    <div v-if="title" class="heading">
      <h2>{{ title }}</h2>
      <NuxtLink v-if="more" :to="more" :aria-label="`${title}: zobacz wszystkie`">Zobacz wszystkie</NuxtLink>
    </div>
    <div class="cards">
      <StreamCard v-for="item in items" :key="item.id" :item />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  items: (StreamSummary | Recording)[]
  title?: string
  /** Page with all of them. */
  more?: string
}>()
</script>

<style scoped>
.heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 2rem 1.5rem;
}
</style>
