<template>
  <!-- The placeholder stays visible until the image has loaded, or if it cannot be loaded. -->
  <img
    :key="assetKey"
    :loading
    :sizes
    :srcset="widths.map(width => `${address(width)} ${width}w`).join(', ')"
    :src="address(widths.at(-1)!)"
    :style="{ backgroundImage: placeholder ? `url('${placeholder}')` : undefined }"
    alt=""
    decoding="async"
  />
</template>

<script setup lang="ts">
const { assetKey, kind } = defineProps<{
  assetKey: string
  kind: 'avatar' | 'thumbnail'
  /** How wide the image is on the page. The browser picks the file by it and by the density of the screen. */
  sizes: string
  placeholder?: string | null
  loading?: 'lazy'
}>()

const { assetsBase } = useRuntimeConfig().public
const widths = computed(() => imageWidths[kind])
const address = (width: number) => `${assetsBase}/${imageFile(assetKey, width)}`
</script>

<style scoped>
img {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--color-raised) center / cover;
  object-fit: cover;
}
</style>
