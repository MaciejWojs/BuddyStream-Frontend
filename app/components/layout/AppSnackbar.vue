<template>
  <div role="alert">
    <div v-if="shown && message" class="snackbar">
      <p>{{ message.text }}</p>
      <BaseIconButton icon="lucide:x" label="Zamknij" @click="hide" />
    </div>
  </div>
</template>

<script setup lang="ts">
const { message } = useSnackbar()
const { isPending: shown, start: show, stop: hide } = useTimeoutFn(() => {}, 6000, { immediate: false })
watch(message, show)
</script>

<style scoped>
.snackbar {
  position: fixed;
  z-index: 2;
  bottom: 1.5rem;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  max-width: calc(100vw - 3rem);
  padding: 0.25rem 0.25rem 0.25rem 1rem;
  border-radius: var(--radius);
  background: var(--color-text);
  box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 25%);
  color: var(--color-background);
  translate: -50%;
}

.snackbar > :deep(button:hover) {
  background: rgb(128 128 128 / 30%);
}
</style>
