<template>
  <div ref="toast" role="alert">
    <div v-if="shown && message" class="snackbar">
      <p>{{ message.text }}</p>
      <button v-if="message.undo" type="button" class="undo" @click="undo">{{ $t('common.undo') }}</button>
      <BaseIconButton icon="lucide:x" :label="$t('common.close')" @click="hide" />
    </div>
  </div>
</template>

<script setup lang="ts">
const { message } = useSnackbar()
const { shown, show, hide } = useToast(useTemplateRef('toast'), 8000)
watch(message, show)

function undo() {
  hide()
  message.value?.undo?.()
}
</script>

<style scoped>
.snackbar {
  position: fixed;
  z-index: 2;
  bottom: calc(var(--snackbar-bottom, 1.5rem) + env(safe-area-inset-bottom));
  left: 50%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: max-content;
  max-width: calc(100vw - 3rem);
  padding: 0.25rem 0.25rem 0.25rem 1rem;
  border-radius: var(--radius);
  background: var(--color-text);
  box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 25%);
  color: var(--color-background);
  translate: -50%;
}

.undo {
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: 0;
  border-radius: var(--radius);
  background: none;
  color: inherit;
  font: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}

.snackbar > :deep(button:hover) {
  background: rgb(128 128 128 / 30%);
}

/* Above the bar with the links. */
@media (width < 48rem) and (height >= 30rem) {
  .snackbar {
    bottom: calc(var(--snackbar-bottom, 5rem) + env(safe-area-inset-bottom));
    max-width: calc(100vw - 1rem);
  }
}
</style>
