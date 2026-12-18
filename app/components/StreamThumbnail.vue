<template>
  <div class="thumbnail">
    <AssetImage v-if="thumbnailKey" :asset-key="thumbnailKey" :placeholder />
    <Icon v-else name="lucide:radio" size="2.5rem" aria-hidden="true" />
    <div v-if="$slots.default" class="badge"><slot /></div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ thumbnailKey?: string | null, placeholder?: string | null }>()
</script>

<style scoped>
.thumbnail {
  position: relative;
  display: grid;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  place-items: center;
  border-radius: var(--radius);
  background: var(--color-raised);
  color: var(--color-text-muted);
}

.badge {
  --badge-background: var(--color-background);

  position: absolute;
  top: 0.625rem;
  left: 0.625rem;
}
</style>
