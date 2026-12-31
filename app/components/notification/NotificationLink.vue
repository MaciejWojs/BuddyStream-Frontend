<template>
  <NuxtLink :to="`/streams/${stream.id}`" class="notification">
    <UserAvatar
      :name="stream.owner.username"
      :avatar-key="stream.owner.avatar_key"
      :placeholder="stream.owner.avatar_placeholder"
    />
    <span>
      <strong>{{ $t('notifications.live', { name: stream.owner.username }) }}</strong>
      <span class="title">{{ stream.title }}</span>
      <BaseRelativeTime :datetime="createdAt" />
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<Pick<UserNotification, 'stream' | 'createdAt'>>()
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
