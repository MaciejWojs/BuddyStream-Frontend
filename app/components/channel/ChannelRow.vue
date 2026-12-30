<template>
  <NuxtLink :to="stream ? `/streams/${stream.id}` : `/channels/${owner.username}`" class="row" :title="owner.username">
    <UserAvatar
      :name="owner.username"
      :avatar-key="owner.avatar_key"
      :placeholder="owner.avatar_placeholder"
      :size="2.25"
    />
    <span class="text">
      <span class="name">{{ owner.username }}</span>
      <span class="title">{{ stream?.title ?? $t('channel.offlineShort') }}</span>
    </span>
    <span v-if="stream" class="viewers">
      {{ formatNumber(stream.viewers) }}<span class="visually-hidden">{{ $t('channel.watching') }}</span>
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{
  owner: UserSummary
  /** Set only while the channel is live. */
  stream?: LiveStream | null
}>()
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
  border-radius: var(--radius);
  color: var(--color-text);
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.row:hover {
  background: var(--color-raised);
  text-decoration: none;
}

.text {
  flex: 1;
  min-width: 0;
}

.name,
.title {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.title {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}

.viewers {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.viewers::before {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--color-live);
  content: '';
}
</style>
