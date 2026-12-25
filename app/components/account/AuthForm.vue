<template>
  <!-- `post` keeps the password out of the URL if the form is sent before the app has loaded. -->
  <form ref="form" method="post" novalidate @submit.prevent="emit('submit')">
    <slot />
    <p class="failure" role="alert">{{ failure }}</p>
    <BaseButton type="submit" :pending>{{ action }}</BaseButton>
  </form>
</template>

<script setup lang="ts">
const {
  action,
  pending,
  failure = ''
} = defineProps<{
  action: string
  pending: boolean
  failure?: string
}>()
const emit = defineEmits<{ submit: [] }>()

const form = useTemplateRef('form')
watch(
  () => pending,
  isPending => {
    if (!isPending) form.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  },
  { flush: 'post' }
)
</script>

<style scoped>
form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.failure {
  color: var(--color-error-text);
  font-size: 0.875rem;
}

.failure:empty {
  margin-top: -0.5rem;
}

form > :deep(.strength) {
  margin-bottom: 1rem;
}
</style>
