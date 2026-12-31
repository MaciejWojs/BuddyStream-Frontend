<template>
  <div class="field">
    <label :for="name">{{ label }}</label>
    <p v-if="hint" :id="`${name}-hint`" class="hint">{{ hint }}</p>

    <div class="control">
      <component
        :is="multiline ? 'textarea' : 'input'"
        v-bind="$attrs"
        :id="name"
        :value
        :name
        required
        :aria-invalid="!!errorMessage"
        :aria-describedby="describedBy"
        @input="handleChange($event, !!errorMessage)"
        @blur="onBlur"
      />
      <slot name="action" />
    </div>

    <p :id="`${name}-error`" class="error" aria-live="polite">
      <template v-if="errorMessage">
        <svg viewBox="0 0 16 16" width="14" height="14" role="img" :aria-label="$t('errors.label')">
          <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.5" />
          <path d="M8 4.5v4M8 11v.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
        </svg>
        {{ errorMessage }}
      </template>
      <!-- The browser may have restored a value that the server did not know. -->
      <span v-if="limit" class="count" aria-live="off" data-allow-mismatch="text">
        {{ $t('count.characters', { used: value?.length ?? 0, limit }) }}
      </span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'

defineOptions({ inheritAttrs: false })

const {
  name,
  label,
  hint,
  multiline = false,
  limit
} = defineProps<{
  name: string
  label: string
  hint?: string
  multiline?: boolean
  /** Shows how many of the allowed characters are used. The schema is what enforces it. */
  limit?: number
}>()

// Typing only updates an error that is already shown. A new one waits until the user leaves the field.
const { value, errorMessage, meta, handleChange, validate } = useField<string>(() => name, undefined, {
  validateOnValueUpdate: false
})

function onBlur() {
  if (meta.dirty && !errorMessage.value) validate()
}

const describedBy = computed(
  () => [hint && `${name}-hint`, errorMessage.value && `${name}-error`].filter(Boolean).join(' ') || undefined
)

// Hydration would clear what the browser has autofilled before Vue started.
if (import.meta.client && useNuxtApp().isHydrating) {
  const input = document.getElementById(name) as HTMLInputElement | null
  if (input?.value) value.value = input.value
}
</script>

<style scoped>
label {
  display: block;
  margin-bottom: 0.5rem;
  font: 600 0.875rem/1.43 var(--font-body);
}

.hint {
  margin: -0.25rem 0 0.5rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  line-height: 1.4;
}

.control {
  position: relative;
}

input,
textarea {
  width: 100%;
  height: 3rem;
  padding: 0 1rem;
  border: 1px solid var(--color-field-line);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: inherit;
  font: inherit;
}

textarea {
  display: block;
  height: 9rem;
  padding: 0.75rem 1rem;
  resize: vertical;
}

input:focus-visible,
textarea:focus-visible {
  outline-offset: -1px;
}

[aria-invalid='true'] {
  border-color: var(--color-error);
  box-shadow: inset 0 0 0 1px var(--color-error);
}

/* A ring besides the browser's tint, so that autofill does not rely on colour alone. */
input:autofill {
  box-shadow: inset 0 0 0 1px var(--color-field-line);
}

input:autofill:focus-visible {
  outline-offset: 2px;
}

/* Always takes up its line: if an error moved the submit button on blur, the click would miss it. */
.error {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 1.125rem;
  margin-top: 0.375rem;
  color: var(--color-error-text);
  font-size: 0.8125rem;
  line-height: 1.125rem;
}

.error svg {
  flex: none;
}

.count {
  margin-left: auto;
  color: var(--color-text-muted);
}
</style>
