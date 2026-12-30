<template>
  <BaseButton v-bind="$attrs" @click="open">{{ action }}</BaseButton>
  <dialog ref="dialog" :aria-labelledby="titleId" closedby="any">
    <h2 :id="titleId">{{ title }}</h2>
    <p><slot /></p>
    <p v-if="failure" class="failure" role="alert">{{ failure }}</p>
    <div class="actions">
      <BaseButton variant="outline" @click="dialog?.close()">{{ $t('common.cancel') }}</BaseButton>
      <BaseButton variant="danger" :pending @click="submit">{{ action }}</BaseButton>
    </div>
  </dialog>
</template>

<script setup lang="ts">
/** A button that asks before it does something that cannot be undone. */
defineOptions({ inheritAttrs: false })
const {
  ready,
  confirm,
  messages = {},
  action
} = defineProps<{
  title: string
  /** The text of both buttons. */
  action: string
  /** Whether there is something to ask about, such as a form that is filled in. */
  ready?: () => Promise<boolean>
  confirm: () => Promise<unknown>
  /** For `describeApiError`. */
  messages?: Record<string, string>
}>()

const titleId = useId()
const dialog = useTemplateRef('dialog')
const pending = ref(false)
const failure = ref('')

async function open() {
  if (ready) {
    const isReady = await ready()
    if (!isReady) return
  }
  failure.value = ''
  dialog.value?.showModal()
}

async function submit() {
  pending.value = true
  failure.value = ''
  try {
    await confirm()
    dialog.value?.close()
  } catch (error) {
    failure.value = describeApiError(error, messages)
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
dialog {
  width: 28rem;
  padding: 1.5rem;
  border: 1px solid var(--color-line);
  border-radius: 1rem;
  background: var(--color-surface);
  color: var(--color-text);
}

dialog::backdrop {
  background: rgb(0 0 0 / 60%);
}

h2 {
  overflow-wrap: anywhere;
}

p {
  margin: 0.75rem 0 1.25rem;
  color: var(--color-text-muted);
}

.failure {
  color: var(--color-error-text);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>
