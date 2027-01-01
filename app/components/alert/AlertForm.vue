<template>
  <form novalidate @submit.prevent="submit">
    <label><input v-model="enabled" type="checkbox" /> {{ $t('alerts.enabled') }}</label>
    <BaseField
      :name="alert.kind"
      :label="$t('alerts.text')"
      :hint="$t('alerts.hint')"
      autocomplete="off"
      :limit="ALERT_MESSAGE_LIMIT"
    />
    <label class="volume">
      {{ $t('alerts.volume') }}
      <input v-model.number="volume" type="range" min="0" max="500" step="10" :aria-valuetext="`${volume}%`" />
      <span>{{ volume }}%</span>
    </label>
    <p v-if="volume > 100" class="hint">{{ $t('alerts.loud') }}</p>
    <div class="row">
      <BaseButton
        type="submit"
        variant="secondary"
        :pending="isSubmitting"
        :aria-label="$t('common.saveWhat', { what: $t(`alerts.kinds.${alert.kind}`) })"
      >
        {{ $t('common.save') }}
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

const { t } = useI18n()
const alerts = useAlertsApi()
const enabled = ref(alert.enabled)
const volume = ref(alert.volume)
// The name of the field is also its id, and there are more of these forms on the page.
const { handleSubmit, isSubmitting, values } = useForm<Record<string, string>>({
  validationSchema: z.object({ [alert.kind]: alertMessageSchema }),
  initialValues: { [alert.kind]: alert.message }
})
const message = ref('')
const failed = ref(false)
// It would say that the new version is saved.
watch([enabled, volume, values], () => {
  message.value = ''
})

const submit = handleSubmit(async body => {
  message.value = ''
  failed.value = false
  try {
    await alerts.change(alert.kind, { enabled: enabled.value, message: body[alert.kind]!, volume: volume.value })
    message.value = t('common.saved')
  } catch {
    failed.value = true
    message.value = t('common.notSaved')
  }
})
</script>

<style scoped>
form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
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

.volume {
  width: 100%;
}

input[type='range'] {
  flex: 1;
  accent-color: var(--color-brand);
}

.volume span {
  min-width: 3rem;
  text-align: right;
}

.hint {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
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

@media (width < 48rem), (height < 30rem) {
  label {
    min-height: 2.75rem;
  }

  input[type='range'] {
    width: 0;
    min-width: 4rem;
    height: 2.75rem;
  }
}
</style>
