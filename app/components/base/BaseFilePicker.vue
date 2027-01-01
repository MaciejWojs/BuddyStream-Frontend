<template>
  <div>
    <BaseButton variant="secondary" icon="lucide:upload" :pending @click="open()">
      <slot />
    </BaseButton>
    <p class="failure" role="alert">{{ failure }}</p>
  </div>
</template>

<script setup lang="ts">
/** A button that asks for a file and passes it to `upload`. `messages` describe the errors of the backend. */
const { accept, messages, upload } = defineProps<{
  accept: string
  messages: Record<string, string>
  upload: (file: File) => Promise<unknown>
}>()

const { t } = useI18n()
const { open, onChange } = useFileDialog({ accept, multiple: false, reset: true })
const pending = ref(false)
const failure = ref('')

onChange(files => send(files?.[0]))

async function send(file?: File) {
  if (!file || pending.value) return

  failure.value = ''
  pending.value = true
  try {
    await upload(file)
  } catch (error) {
    failure.value = describeApiError(error, messages, t('errors.file'))
  } finally {
    pending.value = false
  }
}

/** For a file that came another way, such as a dropped one. */
defineExpose({ send })
</script>

<style scoped>
.failure {
  margin-top: 0.5rem;
  color: var(--color-error-text);
  font-size: 0.8125rem;
}

.failure:empty {
  display: none;
}
</style>
