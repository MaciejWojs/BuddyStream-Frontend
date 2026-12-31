<template>
  <form novalidate @submit.prevent="submit">
    <BaseField name="title" :label="$t('studio.titleField')" autocomplete="off" :limit="STREAM_TEXT_LIMIT" />
    <BaseField name="description" :label="$t('studio.descriptionField')" multiline :limit="STREAM_TEXT_LIMIT" />
    <div class="row">
      <BaseButton type="submit" :variant="stream ? 'secondary' : 'primary'" :pending="isSubmitting">
        {{ stream ? $t('common.save') : $t('studio.create') }}
      </BaseButton>
      <p :class="{ failed }" role="status">{{ message }}</p>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

/** The title and the description of a new stream, or of the one that is there already, also while it is live. */
const { stream, save } = defineProps<{ stream?: StreamBody | null; save: (body: StreamBody) => Promise<unknown> }>()

const { t } = useI18n()
const getSaved = () => ({ title: stream?.title ?? '', description: stream?.description ?? '' })
const { handleSubmit, isSubmitting, meta, resetForm } = useForm({
  validationSchema: streamSchema,
  initialValues: getSaved()
})
const message = ref('')
const failed = ref(false)

// Changed in another tab. What the user is writing here stays.
watch([() => stream?.title, () => stream?.description], () => {
  if (!meta.value.dirty) resetForm({ values: getSaved() })
})

const submit = handleSubmit(async body => {
  const creating = !stream
  message.value = ''
  failed.value = false
  try {
    await save(body)
    resetForm({ values: body })
    if (!creating) message.value = t('common.saved')
  } catch (error) {
    failed.value = true
    message.value = describeApiError(error, {
      'stream.already_active': t('studio.alreadyActive')
    })
  }
})
</script>

<style scoped>
form {
  display: grid;
  gap: 0.5rem;
}

.row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.row p {
  color: var(--color-success);
  font-size: 0.875rem;
}

.row .failed {
  color: var(--color-error-text);
}
</style>
