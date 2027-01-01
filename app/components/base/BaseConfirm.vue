<template>
  <BaseButton v-bind="$attrs" @click="open">{{ action }}</BaseButton>
  <dialog ref="dialog" :aria-labelledby="titleId" closedby="any" @close="letGo">
    <h2 :id="titleId">{{ title }}</h2>
    <p><slot /></p>
    <p v-if="failure" class="failure" role="alert">{{ failure }}</p>
    <p :id="hintId" class="hint">{{ $t('confirm.hold') }}</p>
    <div class="actions">
      <BaseButton variant="outline" @click="dialog?.close()">{{ $t('common.cancel') }}</BaseButton>
      <BaseButton
        class="hold"
        :class="{ holding }"
        variant="danger"
        :pending
        :aria-describedby="hintId"
        @pointerdown.left="hold"
        @pointerup="letGo"
        @pointerleave="letGo"
        @pointercancel="letGo"
        @keydown.enter.space.prevent="holdKey"
        @keyup.enter.space="letGo"
        @blur="letGo"
        @dblclick="submit"
        @contextmenu.prevent
      >
        {{ action }}
      </BaseButton>
    </div>
  </dialog>
</template>

<script setup lang="ts">
const HOLD_MS = 2000

/** A button that asks before it does something that cannot be undone. The answer has to be held or double-clicked. */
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
const hintId = useId()
const dialog = useTemplateRef('dialog')
const pending = ref(false)
const failure = ref('')
const { isPending: holding, start: hold, stop: letGo } = useTimeoutFn(submit, HOLD_MS, { immediate: false })

function holdKey(event: KeyboardEvent) {
  if (!event.repeat) hold()
}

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

.hint {
  font-size: 0.875rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}

.hold {
  position: relative;
  isolation: isolate;
  overflow: clip;
  user-select: none;
  touch-action: manipulation;
}

.hold::after {
  position: absolute;
  z-index: -1;
  inset: 0;
  background: rgb(0 0 0 / 35%);
  content: '';
  scale: 0 1;
  transform-origin: left;
}

.holding::after {
  scale: 1;
}

@media (prefers-reduced-motion: no-preference) {
  .hold::after {
    transition: scale 0.2s;
  }

  .holding::after {
    transition: scale v-bind('`${HOLD_MS}ms`') linear;
  }
}
</style>
