<template>
  <NuxtLink :to="`/streams/${streamId}`" class="notification">
    <UserAvatar :name="owner.username" :avatar-key="owner.avatar_key" :placeholder="owner.avatar_placeholder" />
    <span>
      <strong>{{ $t('notifications.live', { name: owner.username }) }}</strong>
      <span class="title">{{ title }}</span>
      <BaseRelativeTime :datetime="startedAt" />
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{ streamId: string; title: string; startedAt: string; owner: UserSummary }>()
</script>

<style scoped>
.notification {
  display: flex;
  flex: 1;
  gap: 0.75rem;
  min-width: 0;
  padding: 0.75rem;
  border-radius: var(--radius);
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}

.notification:hover {
  background: var(--color-raised);
  text-decoration: none;
}

.notification > span {
  min-width: 0;
  overflow-wrap: anywhere;
}

strong {
  display: block;
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 600;
}

.title {
  display: block;
  font-size: 0.9375rem;
}
</style>
