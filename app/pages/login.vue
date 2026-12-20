<template>
  <div>
    <h1>Zaloguj się</h1>

    <AuthForm action="Zaloguj się" :pending="isSubmitting" :failure @submit="submit">
      <FormField
        name="email"
        label="E-mail"
        type="email"
        autocomplete="username"
        spellcheck="false"
        enterkeyhint="next"
      />
      <PasswordField
        name="password"
        label="Hasło"
        autocomplete="current-password"
        enterkeyhint="done"
      />
    </AuthForm>

    <p class="switch">
      Nie masz konta?
      <NuxtLink to="/register">Załóż konto</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { FetchError } from 'ofetch'
import { useForm } from 'vee-validate'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Zaloguj się' })

const userStore = useUserStore()

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: loginSchema,
  initialValues: { email: '', password: '' }
})
const failure = ref('')

const submit = handleSubmit(async (body) => {
  failure.value = ''
  try {
    await userStore.login(body)
    await navigateTo('/', { replace: true })
  } catch (error) {
    // 422 means a value that no account can have, such as a password that is too short.
    failure.value = [401, 422].includes((error as FetchError).status!)
      ? 'Nieprawidłowy e-mail lub hasło.'
      : 'Coś poszło nie tak. Spróbuj ponownie za chwilę.'
  }
})
</script>

<style scoped>
.switch {
  margin-top: 1.5rem;
  color: var(--color-text-muted);
}
</style>
