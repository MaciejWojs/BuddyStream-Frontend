<template>
  <article>
    <StreamThumbnail
      :thumbnail-key="item.thumbnail_key"
      :placeholder="item.thumbnail_placeholder"
      :loading
      :live="'viewers' in item ? item : undefined"
    >
      <StatusBadge v-if="'viewers' in item" live />
      <StatusBadge v-else :label="formatDuration(item.durationMs / 1000)" />
    </StreamThumbnail>
    <div class="details">
      <UserAvatar
        :name="item.owner.username"
        :avatar-key="item.owner.avatar_key"
        :placeholder="item.owner.avatar_placeholder"
      />
      <div>
        <!-- The link covers the whole card, but its name is only the title. -->
        <NuxtLink :to="`/${'viewers' in item ? 'streams' : 'recordings'}/${item.id}`" class="title">
          {{ item.title }}
        </NuxtLink>
        <p class="username">{{ item.owner.username }}</p>
        <p v-if="'viewers' in item" class="note live">{{ formatViewers(item.viewers) }}</p>
        <p v-else class="note"><BaseRelativeTime :datetime="item.startedAt" /></p>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
defineProps<{ item: LiveStream | Recording; loading?: 'lazy' }>()
</script>

<style scoped>
article {
  position: relative;
}

.details {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

.details > div {
  min-width: 0;
}

.title {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  color: var(--color-text);
  line-height: 1.375;
  overflow-wrap: anywhere;
}

.title::after {
  position: absolute;
  inset: 0;
  border-radius: var(--radius);
  content: '';
}

/* The clamped title would cut off its own outline. */
.title:focus-visible {
  outline: none;
}

.title:focus-visible::after {
  outline: 2px solid var(--color-brand);
  outline-offset: 4px;
}

.username,
.note {
  overflow: hidden;
  margin-top: 0.25rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note {
  font-weight: 600;
}

.note.live {
  color: var(--color-live-text);
}

@media (width < 48rem), (height < 30rem) {
  .username {
    overflow-wrap: anywhere;
    white-space: normal;
  }
}
</style>
