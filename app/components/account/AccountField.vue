<template>
  <!-- One value of the account, saved on its own. -->
  <form novalidate @submit.prevent="submit">
    <BaseField v-bind="$attrs" :name :label :hint />
    <BaseButton
      type="submit"
      variant="secondary"
      :pending="isSubmitting"
      :aria-label="$t('common.saveWhat', { what: label })"
    >
      {{ $t('common.save') }}
    </BaseButton>
    <p class="status" :class="{ failed }" role="status">{{ message }}</p>
  </form>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

defineOptions({ inheritAttrs: false })

const { name, schema, save, taken } = defineProps<{
  name: 'username' | 'email'
  label: string
  hint?: string
  schema: typeof usernameSchema | typeof emailSchema
  save: (value: string) => Promise<Account>
  /** Error for a value that belongs to somebody else. */
  taken: string
}>()

const { t } = useI18n()
const { user } = storeToRefs(useUserStore())

const { handleSubmit, isSubmitting, setErrors, resetForm } = useForm<Record<string, string>>({
  validationSchema: schema,
  initialValues: { [name]: user.value?.[name] ?? '' }
})
const message = ref('')
const failed = ref(false)

const submit = handleSubmit(async body => {
  message.value = ''
  failed.value = false
  try {
    const account = await save(body[name]!)
    user.value = { ...user.value!, ...account }
    resetForm({ values: { [name]: user.value[name] } })
    message.value = t('common.saved')
  } catch (error) {
    if (readApiError(error).status === 409) return setErrors({ [name]: taken })
    failed.value = true
    message.value = t('common.notSaved')
  }
})
</script>

<style scoped>
form {
  display: grid;
  grid-template-columns: 1fr auto;
  column-gap: 0.75rem;
}

/* The row of the error under the field is 1.5rem high, so this lines the button up with the input. */
.button {
  align-self: end;
  height: 3rem;
  margin-bottom: 1.5rem;
}

.status {
  grid-column: 1 / -1;
  min-height: 1.25rem;
  color: var(--color-success);
  font-size: 0.8125rem;
}

.failed {
  color: var(--color-error-text);
}

/* The button goes under the field, which gets the whole width. */
@media (width < 30rem) {
  form {
    grid-template-columns: minmax(0, 1fr);
  }

  .button {
    justify-self: start;
    height: auto;
  }
}
</style>
