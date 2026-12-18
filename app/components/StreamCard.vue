<template>
  <article>
    <StreamThumbnail :thumbnail-key :placeholder>
      <StatusBadge :live :label="duration" />
    </StreamThumbnail>
    <div class="details">
      <UserAvatar :name="username" :avatar-key />
      <div>
        <!-- The link covers the whole card, but its name is only the title. -->
        <NuxtLink :to class="title">{{ title }}</NuxtLink>
        <p class="username">{{ username }}</p>
        <p class="note" :class="{ live }">{{ note }}</p>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  to: string
  title: string
  username: string
  avatarKey?: string | null
  thumbnailKey?: string | null
  placeholder?: string | null
  live?: boolean
  /** Length of a recording, such as `1:12:09`. */
  duration?: string
  /** Number of viewers, or when it was recorded. */
  note: string
}>()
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
</style>
