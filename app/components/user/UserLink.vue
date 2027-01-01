<template>
  <div class="user">
    <UserAvatar :name="owner.username" :avatar-key="owner.avatar_key" :placeholder="owner.avatar_placeholder" :size />
    <div>
      <NuxtLink :to="`/channels/${owner.username}`">{{ owner.username }}</NuxtLink>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
const { size = 2.75 } = defineProps<{ owner: UserSummary; size?: number }>()
</script>

<style scoped>
.user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.user > div {
  min-width: 0;
}

a {
  display: block;
  overflow: hidden;
  color: var(--color-text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The whole row with the picture, at least 2.75rem high. */
@media (hover: none) {
  .user {
    position: relative;
  }

  a::after {
    position: absolute;
    inset: min(0px, 50% - 1.375rem) 0;
    content: '';
  }
}
</style>
