<template>
  <BasePanel :title="$t('publishing.title')">
    <p v-if="error" class="failed" role="alert">{{ $t('publishing.failed') }}</p>
    <label v-for="kind in kinds" v-else :key="kind">
      <input
        :id="kind"
        type="checkbox"
        :checked="publishing[kind]"
        :disabled="pending || saving"
        @change="toggle(kind, $event)"
      />
      <span>
        {{ $t(`publishing.${kind}`) }}
        <small>{{ $t(`publishing.${kind}Text`) }}</small>
      </span>
    </label>
    <p :class="{ failed }" role="status">{{ message }}</p>
  </BasePanel>
</template>

<script setup lang="ts">
const { publishing, error, pending, change } = usePublishing()

const { t } = useI18n()
const kinds = ['streams', 'recordings'] as const
const saving = ref(false)
const failed = ref(false)
const message = ref('')

async function toggle(kind: (typeof kinds)[number], { target }: Event) {
  const input = target as HTMLInputElement
  saving.value = true
  failed.value = false
  message.value = ''
  try {
    await change({ ...publishing.value, [kind]: input.checked })
    message.value = t('common.saved')
  } catch {
    input.checked = publishing.value[kind]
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
