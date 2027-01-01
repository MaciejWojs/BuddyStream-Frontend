<template>
  <section class="banner">
    <Icon :name="publishing.streams ? 'lucide:globe' : 'lucide:eye-off'" aria-hidden="true" />
    <div>
      <h2>{{ publishing.streams ? $t('publishing.streamsAtOnce') : $t('publishing.streamsLater') }}</h2>
      <p>
        {{ publishing.streams ? $t('publishing.streamsAtOnceText') : $t('publishing.streamsLaterText') }}
        {{ publishing.recordings ? $t('publishing.recordingsAtOnce') : $t('publishing.recordingsLater') }}
      </p>
    </div>
    <NuxtLink to="/settings#streams">{{ $t('publishing.change') }}</NuxtLink>
  </section>
</template>

<script setup lang="ts">
/** Tells the streamer who will see them before they start. */
defineProps<{ publishing: Publishing }>()
</script>

<style scoped>
.banner {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
  padding: 1.25rem 1.5rem;
  border-radius: 1rem;
  background: var(--color-brand);
  color: var(--color-on-brand);
}

.banner > :deep(svg) {
  flex: none;
  font-size: 2rem;
}

h2 {
  margin-bottom: 0.25rem;
}

a {
  flex: none;
  margin-left: auto;
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  background: var(--color-on-brand);
  color: #1d4fcb;
  font: 600 0.875rem/1.43 var(--font-body);
}

a:focus-visible {
  outline-color: var(--color-on-brand);
  outline-offset: 2px;
}

@media (width < 48rem) {
  .banner {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 1.25rem;
  }

  a {
    display: flex;
    align-items: center;
    min-height: 2.75rem;
    margin-left: 0;
  }
}
</style>
