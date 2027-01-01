<template>
  <div class="search">
    <form role="search" action="/search" @submit.prevent="navigateTo({ path: '/search', query: { q: query } })">
      <Icon name="lucide:search" size="1.25rem" aria-hidden="true" />
      <input
        v-model="query"
        type="search"
        name="q"
        required
        :aria-label="$t('common.search')"
        :placeholder="$t('search.placeholder')"
        enterkeyhint="search"
      />
    </form>
    <CommandPalette />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const query = ref('')

// Keeps the words on the page with the results and clears them after leaving it.
watch(
  () => route.query.q,
  q => {
    query.value = String(q ?? '')
  },
  { immediate: true }
)
</script>

<style scoped>
/* The hint of the palette lies over the field. */
.search {
  position: relative;
}

form > :deep(svg) {
  position: absolute;
  top: 0.75rem;
  left: 1rem;
  color: var(--color-text-muted);
  pointer-events: none;
}

input {
  width: 100%;
  height: 2.75rem;
  padding: 0 5rem 0 3rem;
  border: 1px solid var(--color-field-line);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: inherit;
  font: inherit;
}

input::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}

/* The palette searches too. */
@media (width < 48rem), (height < 30rem) {
  form {
    display: none;
  }
}
</style>
