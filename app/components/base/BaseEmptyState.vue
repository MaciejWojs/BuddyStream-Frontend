<template>
  <section class="empty">
    <Icon :name="icon" size="2.5rem" aria-hidden="true" />
    <component :is="heading">{{ title }}</component>
    <p>{{ text }}</p>
    <slot />
  </section>
</template>

<script setup lang="ts">
const { heading = 'h2' } = defineProps<{
  icon: string
  title: string
  text: string
  /** `h1` when nothing else names the page. */
  heading?: 'h1' | 'h2'
}>()
</script>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 4rem 1.5rem;
  border-radius: 1rem;
  background: var(--color-surface);
  text-align: center;
}

.empty > :deep(svg),
p {
  color: var(--color-text-muted);
}

p {
  max-width: 28rem;
  margin-bottom: 0.5rem;
  text-wrap: balance;
}

@media (width < 48rem), (height < 30rem) {
  .empty {
    padding: 2rem 1rem;
    overflow-wrap: anywhere;
  }
}
</style>
