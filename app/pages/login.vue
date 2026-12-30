<template>
  <div>
    <h1>{{ $t('common.signIn') }}</h1>

    <AuthForm :action="$t('common.signIn')" :pending="isSubmitting" :failure @submit="submit">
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
        autocomplete="current-password"
        enterkeyhint="done"
      />
    </AuthForm>

    <p class="switch">
      {{ $t('auth.noAccount') }}
      <NuxtLink to="/register">{{ $t('common.signUp') }}</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

definePageMeta({ layout: 'auth', middleware: 'guest' })
const { t } = useI18n()
useHead({ title: () => t('common.signIn') })

const userStore = useUserStore()

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: loginSchema,
  initialValues: { email: '', password: '' }
})
const failure = ref('')

const submit = handleSubmit(async body => {
  failure.value = ''
  try {
    await userStore.login(body)
    await navigateTo('/', { replace: true })
  } catch (error) {
    // 422 means a value that no account can have, such as a password that is too short.
    const wrong = t('auth.wrong')
    failure.value = describeApiError(error, {
      401: wrong,
      422: wrong,
      'auth.account.blocked': t('errors.accountBlocked')
    })
  }
})
</script>

<style scoped>
.switch {
  margin-top: 1.5rem;
  color: var(--color-text-muted);
}
</style>
