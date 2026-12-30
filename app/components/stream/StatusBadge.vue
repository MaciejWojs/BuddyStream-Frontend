<template>
  <span class="badge" :class="{ live }">{{ live ? $t('common.live') : label }}</span>
</template>

<script setup lang="ts">
defineProps<{ live?: boolean; label?: string }>()
</script>

<style scoped>
.badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.5rem;
  background: var(--badge-background, var(--color-raised));
  color: var(--color-text);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.125rem;
}

.live {
  background: var(--color-live);
  color: var(--color-on-live);
}

.live::before {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: currentColor;
  content: '';
}
</style>
