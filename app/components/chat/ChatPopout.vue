<template>
  <a
    :href="address"
    target="_blank"
    :aria-label="$t('chat.popout')"
    :title="$t('chat.popout')"
    @click.exact.prevent="open"
  >
    <Icon name="lucide:picture-in-picture-2" size="1.25rem" aria-hidden="true" />
  </a>
</template>

<script setup lang="ts">
const { streamId } = defineProps<{ streamId: string }>()

const address = computed(() => `/streams/${streamId}/chat`)

function open() {
  // The name brings back the window that is already open.
  const popup = window.open(address.value, `chat-${streamId}`, 'popup,width=420,height=720')
  popup?.focus()
}
</script>

<style scoped>
a {
  display: inline-grid;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: var(--radius);
  color: inherit;
}

a:hover {
  background: var(--color-raised);
}

/* A phone has no windows to put side by side. */
@media (hover: none) {
  a {
    display: none;
  }
}
</style>
