<template>
  <section>
    <div v-if="title" class="heading">
      <h2>{{ title }}</h2>
      <NuxtLink v-if="more" :to="more" :aria-label="$t('streams.seeAllOf', { title })">{{
        $t('streams.seeAll')
      }}</NuxtLink>
    </div>
    <div class="cards">
      <!-- The first row is usually on the screen at once, so it does not wait. -->
      <StreamCard v-for="(item, index) in items" :key="item.id" :item :loading="index < 4 ? undefined : 'lazy'" />
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  items: (LiveStream | Recording)[]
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
  grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr));
  gap: 2rem 1.5rem;
}

@media (width < 48rem), (height < 30rem) {
  .heading {
    gap: 0.5rem;
  }

  /* A hit area of 44px that takes no room. */
  .heading a {
    flex: none;
    margin: -0.75rem -0.5rem;
    padding: 0.75rem 0.5rem;
  }
}
</style>
