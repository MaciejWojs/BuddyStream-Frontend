<template>
  <label v-for="{ name, label, text } in options" :key="name">
    <input
      :id="name"
      type="checkbox"
      :checked="values[name]"
      :disabled="disabled || saving"
      @change="toggle(name, $event)"
    />
    <span>
      {{ label }}
      <small>{{ text }}</small>
    </span>
  </label>
  <p :class="{ failed }" role="status">{{ message }}</p>
</template>

<script setup lang="ts" generic="Name extends string">
/** Settings that are saved one by one, as soon as they are changed. */
const { values, save } = defineProps<{
  options: { name: Name; label: string; text: string }[]
  values: Record<Name, boolean>
  disabled?: boolean
  save: (name: Name, checked: boolean) => Promise<unknown>
}>()

const { t } = useI18n()
const saving = ref(false)
const failed = ref(false)
const message = ref('')

async function toggle(name: Name, { target }: Event) {
  const input = target as HTMLInputElement
  saving.value = true
  failed.value = false
  message.value = ''
  try {
    await save(name, input.checked)
    message.value = t('common.saved')
  } catch {
    input.checked = values[name]
    failed.value = true
    message.value = t('common.notSaved')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
label {
  display: flex;
  align-items: start;
  gap: 0.75rem;
  margin-bottom: 1rem;
  cursor: pointer;
}

input {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
  margin: 0.125rem 0 0;
  accent-color: var(--color-brand);
  /* A link to the setting shows the title of the panel too. */
  scroll-margin-top: 10rem;
}

small {
  display: block;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

p {
  min-height: 1.25rem;
  color: var(--color-success);
  font-size: 0.875rem;
}

.failed {
  color: var(--color-error-text);
}
</style>
