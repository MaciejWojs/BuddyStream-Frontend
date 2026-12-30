<template>
  <form novalidate @submit.prevent="submit">
    <label><input v-model="enabled" type="checkbox" /> Pokazuj ten alert</label>
    <BaseField :name="alert.kind" label="Treść" :hint autocomplete="off" :limit="ALERT_MESSAGE_LIMIT" />
    <div class="row">
      <BaseButton
        type="submit"
        variant="secondary"
        :pending="isSubmitting"
        :aria-label="`Zapisz: ${alertTitles[alert.kind]}`"
      >
        Zapisz
      </BaseButton>
      <AlertTestButton :kind="alert.kind" />
      <p :class="{ failed }" role="status">{{ message }}</p>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'
import { z } from 'zod'

const { alert } = defineProps<{ alert: Alert }>()

const alerts = useAlertsApi()
const hint = 'W miejscu {nick} pojawi się nazwa użytkownika.'
const enabled = ref(alert.enabled)
// The name of the field is also its id, and there are more of these forms on the page.
const { handleSubmit, isSubmitting } = useForm<Record<string, string>>({
  validationSchema: z.object({ [alert.kind]: alertMessageSchema }),
  initialValues: { [alert.kind]: alert.message }
})
const message = ref('')
const failed = ref(false)

const submit = handleSubmit(async body => {
  message.value = ''
  failed.value = false
  try {
    await alerts.change(alert.kind, { enabled: enabled.value, message: body[alert.kind]! })
    message.value = 'Zapisano.'
  } catch {
    failed.value = true
    message.value = 'Nie udało się zapisać. Spróbuj ponownie za chwilę.'
  }
})
</script>

<style scoped>
form {
  display: grid;
  gap: 0.75rem;
}

label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: fit-content;
  cursor: pointer;
}

input[type='checkbox'] {
  width: 1.125rem;
  height: 1.125rem;
  margin: 0;
  accent-color: var(--color-brand);
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.row p {
  color: var(--color-success);
  font-size: 0.875rem;
}

.row .failed {
  color: var(--color-error-text);
}
</style>
