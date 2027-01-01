<template>
  <article>
    <StreamThumbnail
      :thumbnail-key="item.thumbnail_key"
      :placeholder="item.thumbnail_placeholder"
      sizes="12rem"
      loading="lazy"
    >
      <StatusBadge v-if="item.durationMs" :label="formatDuration(item.durationMs / 1000)" />
    </StreamThumbnail>
    <div class="details">
      <h2>
        <NuxtLink v-if="ready" :to="`/recordings/${item.id}`">{{ item.title }}</NuxtLink>
        <template v-else>{{ item.title }}</template>
      </h2>
      <p>{{ $t(`ownRecordings.${state}`) }} · <BaseRelativeTime :datetime="item.startedAt" /></p>
      <p v-if="failure" class="failure" role="alert">{{ failure }}</p>
    </div>
    <div class="actions">
      <BaseButton
        v-if="ready"
        :variant="item.publishedAt ? 'outline' : 'primary'"
        :icon="item.publishedAt ? 'lucide:lock' : 'lucide:globe'"
        :pending
        @click="toggle"
      >
        {{ item.publishedAt ? $t('ownRecordings.hide') : $t('live.publish') }}
      </BaseButton>
      <BaseConfirm
        v-if="item.status !== 'processing'"
        variant="danger"
        icon="lucide:trash-2"
        :title="$t('ownRecordings.ask', { title: item.title })"
        :action="$t('ownRecordings.delete')"
        :confirm="remove"
      >
        {{ $t('ownRecordings.warning') }}
      </BaseConfirm>
    </div>
  </article>
</template>

<script setup lang="ts">
const { item, change } = defineProps<{
  item: OwnRecording
  change: (isPublic: boolean) => Promise<unknown>
  remove: () => Promise<unknown>
}>()

const ready = computed(() => item.status === 'ready')
const state = computed(() => {
  if (item.status !== 'ready') return item.status
  return item.publishedAt ? 'public' : 'private'
})

const pending = ref(false)
const failure = ref('')

async function toggle() {
  pending.value = true
  failure.value = ''
  try {
    await change(!item.publishedAt)
  } catch (error) {
    failure.value = describeApiError(error, {})
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
article {
  display: grid;
  grid-template-columns: 12rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1rem;
  background: var(--color-surface);
}

.details {
  display: grid;
  gap: 0.25rem;
}

.actions {
  display: flex;
  gap: 0.75rem;
}

h2 {
  font-size: 1rem;
  overflow-wrap: anywhere;
}

h2 a {
  color: inherit;
}

p {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.failure {
  color: var(--color-error-text);
}

@media (width < 60rem) {
  article {
    grid-template-columns: minmax(0, 1fr);
    justify-items: start;
  }

  article > :first-child {
    width: 100%;
    max-width: 24rem;
  }

  .actions {
    flex-wrap: wrap;
  }
}
</style>
