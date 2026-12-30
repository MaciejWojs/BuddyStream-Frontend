<template>
  <div>
    <h1>{{ $t('common.signUp') }}</h1>

    <AuthForm :action="$t('common.signUp')" :pending="isSubmitting" :failure @submit="submit">
      <BaseField
        name="username"
        :label="$t('common.username')"
        autocomplete="nickname"
        autocapitalize="none"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="next"
      />
      <!-- People sign in with the e-mail, so this is what password managers should save as the username. -->
      <BaseField
        name="email"
        :label="$t('common.email')"
        type="email"
        autocomplete="username"
        spellcheck="false"
        enterkeyhint="next"
      />
      <PasswordField
        name="password"
        :label="$t('common.password')"
        :hint="$t('auth.passwordHint')"
        autocomplete="new-password"
        enterkeyhint="done"
      />
      <PasswordStrength :password="values.password" />
    </AuthForm>

    <p class="switch">
      {{ $t('auth.hasAccount') }}
      <NuxtLink to="/login">{{ $t('common.signIn') }}</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

definePageMeta({ layout: 'auth', middleware: 'guest' })
const { t } = useI18n()
useHead({ title: () => t('common.signUp') })

const userStore = useUserStore()

const { values, handleSubmit, isSubmitting, setErrors } = useForm({
  validationSchema: registerSchema,
  initialValues: { username: '', email: '', password: '' }
})
const failure = ref('')

const submit = handleSubmit(async body => {
  failure.value = ''
  try {
    await userStore.register(body)
    await navigateTo('/', { replace: true })
  } catch (error) {
    const { code } = readApiError(error)
    if (code === 'user.already_exists') setErrors({ email: t('auth.emailTaken') })
    else if (code === 'user.username.taken' || code === 'user.username.reserved')
      setErrors({ username: t('auth.usernameTaken') })
    else failure.value = describeApiError(error, {})
  }
})
</script>

<style scoped>
.switch {
  margin-top: 1.5rem;
  color: var(--color-text-muted);
}
</style>
