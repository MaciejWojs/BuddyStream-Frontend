<template>
  <dialog ref="dialog" aria-labelledby="block-title" closedby="any">
    <h2 id="block-title">{{ $t('chat.askBlock', { name }) }}</h2>
    <p>{{ $t('chat.blockText') }}</p>
    <form method="dialog" @submit="emit('confirm', seconds)">
      <fieldset>
        <legend>{{ $t('chat.howLong') }}</legend>
        <label v-for="option in options" :key="option.seconds">
          <input v-model="seconds" type="radio" name="seconds" :value="option.seconds" /> {{ $t(option.label) }}
        </label>
      </fieldset>
      <div class="actions">
        <BaseButton variant="outline" @click="dialog?.close()">{{ $t('common.cancel') }}</BaseButton>
        <BaseButton type="submit" variant="danger">{{ $t('chat.block') }}</BaseButton>
      </div>
    </form>
  </dialog>
</template>

<script setup lang="ts">
defineProps<{ name: string }>()
const emit = defineEmits<{ confirm: [seconds: number] }>()

const MINUTE = 60
const DAY = 24 * 60 * MINUTE
const options = [
  { label: 'chat.minute', seconds: MINUTE },
  { label: 'chat.tenMinutes', seconds: 10 * MINUTE },
  { label: 'chat.hour', seconds: 60 * MINUTE },
  { label: 'chat.day', seconds: DAY },
  { label: 'chat.week', seconds: 7 * DAY }
]

const dialog = useTemplateRef('dialog')
const seconds = ref(10 * MINUTE)

defineExpose({ open: () => dialog.value?.showModal() })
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

fieldset {
  margin: 0 0 1.5rem;
  padding: 0;
  border: 0;
}

legend {
  margin-bottom: 0.25rem;
  padding: 0;
  font-weight: 600;
}

label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.25rem;
  cursor: pointer;
}

input {
  width: 1.125rem;
  height: 1.125rem;
  margin: 0;
  accent-color: var(--color-brand);
}

@media (width < 48rem), (height < 30rem) {
  fieldset {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr));
  }

  label {
    min-height: 2.75rem;
  }
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>
