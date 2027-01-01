<template>
  <section class="featured">
    <StreamThumbnail
      :thumbnail-key="stream.thumbnail_key"
      :placeholder="stream.thumbnail_placeholder"
      sizes="(width < 48rem) 100vw, 60vw"
      fetchpriority="high"
      :live="stream"
    >
      <StatusBadge live />
    </StreamThumbnail>
    <div class="details">
      <slot />
      <BaseButton :to="`/streams/${stream.id}`" :variant icon="lucide:play">{{ action }}</BaseButton>
    </div>
  </section>
</template>

<script setup lang="ts">
/** One stream shown large. The slot says what it is. */
const { variant = 'primary' } = defineProps<{
  stream: LiveStream
  action: string
  variant?: 'primary' | 'secondary'
}>()
</script>

<style scoped>
.featured {
  display: grid;
  grid-template-columns: 2fr minmax(18rem, 1fr);
  overflow: hidden;
  border-radius: 1rem;
  background: var(--color-surface);
}

.thumbnail {
  border-radius: 0;
}

.details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
  padding: 1.5rem;
}

.details > .button {
  margin-top: auto;
}

@media (width < 48rem) {
  .featured {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width < 48rem), (height < 30rem) {
  .details {
    padding: 1rem;
    overflow-wrap: anywhere;
  }

  /* The name of the streamer: a hit area of 44px that takes no room, and a long name in full. */
  .details :deep(.user a) {
    margin-block: -0.625rem;
    padding-block: 0.625rem;
    white-space: normal;
  }
}

@media (height < 30rem) {
  .featured {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
  }
}
</style>
