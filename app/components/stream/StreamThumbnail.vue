<template>
  <div class="thumbnail">
    <BaseAssetImage
      v-if="thumbnailKey"
      v-bind="$attrs"
      :asset-key="thumbnailKey"
      kind="thumbnail"
      :sizes
      :placeholder
    />
    <Icon v-else name="lucide:radio" size="2.5rem" aria-hidden="true" />
    <div v-if="$slots.default" class="badge"><slot /></div>
  </div>
</template>

<script setup lang="ts">
/** Other attributes, such as `loading`, go to the image. */
defineOptions({ inheritAttrs: false })
const { sizes = '(width < 48rem) 100vw, 24rem' } = defineProps<{
  thumbnailKey?: string | null
  placeholder?: string | null
  /** The default is for a card or a column. */
  sizes?: string
}>()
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
