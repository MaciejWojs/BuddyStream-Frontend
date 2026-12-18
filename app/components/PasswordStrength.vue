<template>
  <div class="strength" :class="{ strong }">
    <div class="bars" aria-hidden="true">
      <span v-for="bar in 4" :key="bar" :class="{ filled: score !== null && bar <= Math.max(score, 1) }" />
    </div>
    <p>{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
const { password } = defineProps<{ password: string }>()

const score = computedAsync(() => (password ? getPasswordScore(password) : null), null)
const strong = computed(() => score.value !== null && score.value >= 3)
const description = computed(() =>
  score.value === null
    ? 'Siła hasła'
    : ['Bardzo słabe hasło', 'Bardzo słabe hasło', 'Słabe hasło', 'Mocne hasło', 'Bardzo mocne hasło'][score.value]
)
</script>

<style scoped>
.strength {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  line-height: 1.4;
}

.strong {
  color: var(--color-success);
}

.bars {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.bars span {
  height: 0.375rem;
  border-radius: 0.1875rem;
  background: var(--color-line);
}

.bars .filled {
  background: currentColor;
}
</style>
