<template>
  <!-- One value of the account, saved on its own. -->
  <form novalidate @submit.prevent="submit">
    <FormField v-bind="$attrs" :name :label :hint />
    <AppButton type="submit" variant="secondary" :pending="isSubmitting" :aria-label="`Zapisz: ${label}`">
      Zapisz
    </AppButton>
    <p class="status" :class="{ failed }" role="status">{{ message }}</p>
  </form>
</template>

<script setup lang="ts">
import type { FetchError } from 'ofetch'
import { useForm } from 'vee-validate'

defineOptions({ inheritAttrs: false })

const { name, schema, save, taken } = defineProps<{
  name: 'username' | 'email'
  label: string
  hint?: string
  schema: typeof usernameSchema | typeof emailSchema
  save: (value: string) => Promise<User>
  /** Error for a value that belongs to somebody else. */
  taken: string
}>()

const { user } = storeToRefs(useUserStore())

const { handleSubmit, isSubmitting, setErrors, resetForm } = useForm<Record<string, string>>({
  validationSchema: schema,
  initialValues: { [name]: user.value?.[name] ?? '' }
})
const message = ref('')
const failed = ref(false)

const submit = handleSubmit(async (body) => {
  message.value = ''
  failed.value = false
  try {
    user.value = await save(body[name]!)
    resetForm({ values: { [name]: user.value[name] } })
    message.value = 'Zapisano.'
  } catch (error) {
    if ((error as FetchError).status === 409) return setErrors({ [name]: taken })
    failed.value = true
    message.value = 'Nie udało się zapisać. Spróbuj ponownie za chwilę.'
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
</style>
