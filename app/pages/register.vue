<template>
  <div>
    <h1>Załóż konto</h1>

    <AuthForm action="Załóż konto" :pending="isSubmitting" :failure @submit="submit">
      <FormField
        name="username"
        label="Nazwa użytkownika"
        autocomplete="nickname"
        autocapitalize="none"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="next"
      />
      <!-- People sign in with the e-mail, so this is what password managers should save as the username. -->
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
        hint="Od 14 do 64 znaków: małe i wielkie litery, cyfra i znak specjalny."
        autocomplete="new-password"
        enterkeyhint="done"
      />
      <PasswordStrength :password="values.password" />
    </AuthForm>

    <p class="switch">
      Masz już konto?
      <NuxtLink to="/login">Zaloguj się</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { FetchError } from 'ofetch'
import { useForm } from 'vee-validate'

definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Załóż konto' })

const userStore = useUserStore()

const { values, handleSubmit, isSubmitting, setErrors } = useForm({
  validationSchema: registerSchema,
  initialValues: { username: '', email: '', password: '' }
})
const failure = ref('')

const submit = handleSubmit(async (body) => {
  failure.value = ''
  try {
    await userStore.register(body)
    await navigateTo('/', { replace: true })
  } catch (error) {
    const code = (error as FetchError).data?.code
    if (code === 'user.already_exists') setErrors({ email: 'Ten e-mail ma już konto. Zaloguj się.' })
    else if (code === 'user.username.taken') setErrors({ username: 'Ta nazwa jest już zajęta. Wybierz inną.' })
    else failure.value = 'Coś poszło nie tak. Spróbuj ponownie za chwilę.'
  }
})
</script>

<style scoped>
.switch {
  margin-top: 1.5rem;
  color: var(--color-text-muted);
}
</style>
