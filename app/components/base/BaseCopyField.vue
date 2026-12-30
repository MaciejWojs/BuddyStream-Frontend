<template>
  <div>
    <label :for="id">{{ label }}</label>
    <div class="control">
      <input :id :value :type="secret ? 'password' : 'text'" readonly autocomplete="off" />
      <BaseIconButton
        :icon="copied ? 'lucide:check' : 'lucide:copy'"
        :label="copied ? $t('field.copied') : $t('field.copy', { what: label })"
        @click="copy()"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
/** A value to paste into another program. */
const { value, secret = false } = defineProps<{ label: string; value: string; secret?: boolean }>()

const id = useId()
const { copy, copied } = useClipboard({ source: () => value, legacy: true })
</script>

<style scoped>
label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.control {
  position: relative;
}

input {
  width: 100%;
  height: 3rem;
  padding: 0 3.25rem 0 1rem;
  border: 1px solid var(--color-field-line);
  border-radius: var(--radius);
  background: var(--color-background);
  color: inherit;
  font: inherit;
  text-overflow: ellipsis;
}

button {
  position: absolute;
  top: 0.125rem;
  right: 0.125rem;
}
</style>
