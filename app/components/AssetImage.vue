<template>
  <!-- The placeholder stays visible until the image has loaded, or if it cannot be loaded. -->
  <img
    :key="assetKey"
    :src="`${assetsBase}/${assetKey}.webp`"
    :style="{ backgroundImage: placeholder ? `url('${placeholder}')` : undefined }"
    alt=""
    decoding="async"
  >
</template>

<script setup lang="ts">
defineProps<{ assetKey: string, placeholder?: string | null }>()

const { assetsBase } = useRuntimeConfig().public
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
