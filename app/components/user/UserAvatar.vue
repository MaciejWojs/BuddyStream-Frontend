<template>
  <!-- The name is always written next to the picture, so it says nothing new. -->
  <span class="avatar" aria-hidden="true">
    <BaseAssetImage
      v-if="avatarKey"
      :asset-key="avatarKey"
      kind="avatar"
      :sizes="`${size}rem`"
      :placeholder
      loading="lazy"
    />
    <template v-else>{{ name[0] }}</template>
  </span>
</template>

<script setup lang="ts">
const { size = 2.5 } = defineProps<{
  name: string
  avatarKey?: string | null
  placeholder?: string | null
  /** In rem. */
  size?: number
}>()
</script>

<style scoped>
.avatar {
  display: inline-grid;
  flex: none;
  width: calc(v-bind(size) * 1rem);
  height: calc(v-bind(size) * 1rem);
  overflow: hidden;
  place-items: center;
  border-radius: 50%;
  background: var(--color-raised);
  color: var(--color-text);
  font: 700 calc(v-bind(size) * 0.42rem)/1 var(--font-heading);
  text-transform: uppercase;
}
</style>
