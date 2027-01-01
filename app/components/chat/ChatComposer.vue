<template>
  <form novalidate @submit.prevent="submit">
    <ChatReactions v-if="status === 'joined'" />
    <div class="control">
      <input
        v-model="body"
        name="body"
        :aria-label="$t('chat.message')"
        :placeholder="$t('chat.write')"
        autocomplete="off"
        enterkeyhint="send"
        :disabled="status !== 'joined'"
        :aria-invalid="!!shownFailure"
        aria-describedby="chat-note"
      />
      <button
        type="submit"
        :aria-label="$t('chat.send')"
        :title="$t('chat.send')"
        :disabled="status !== 'joined' || isSubmitting"
      >
        <Icon name="lucide:send" size="1.25rem" aria-hidden="true" />
      </button>
    </div>
    <p id="chat-note" class="note">
      <span class="failure" role="alert">{{ shownFailure }}</span>
      <span>{{ $t('count.characters', { used: body.length, limit: CHAT_MESSAGE_LIMIT }) }}</span>
    </p>
  </form>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

type Chat = ReturnType<typeof useChat>

const { send } = defineProps<{ status: Chat['status']['value']; send: Chat['send'] }>()
/** Also for what went wrong elsewhere in the chat. */
const failure = ref('')

const { handleSubmit, defineField, errors, isSubmitting, resetForm } = useForm({
  validationSchema: chatMessageSchema,
  initialValues: { body: '' }
})
const [body] = defineField('body', { validateOnModelUpdate: false })
const shownFailure = computed(() => errors.value.body || failure.value)
watch(body, () => {
  failure.value = ''
})

const submit = handleSubmit(async values => {
  try {
    await send(values.body)
    resetForm()
  } catch (error) {
    failure.value = describeChatError(error)
  }
})
</script>

<style scoped>
.control {
  position: relative;
}

.control input {
  width: 100%;
  height: 3rem;
  padding: 0 3.25rem 0 1rem;
  border: 1px solid var(--color-field-line);
  border-radius: var(--radius);
  background: var(--color-background);
  color: inherit;
  font: inherit;
}

.control input::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}

.control input[aria-invalid='true'] {
  border-color: var(--color-error);
}

.control button {
  position: absolute;
  inset: 0.125rem 0.125rem 0.125rem auto;
  display: grid;
  width: 2.75rem;
  place-items: center;
  border: 0;
  border-radius: 0.625rem;
  background: none;
  color: var(--color-brand-text);
  cursor: pointer;
}

.control input:disabled,
.control button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.note {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.375rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

.failure {
  color: var(--color-error-text);
}

@media (width < 48rem), (height < 30rem) {
  /* The place of the reactions before they appear. */
  .control:first-child {
    margin-top: 3rem;
  }
}

/* No room for the number of characters. An error still shows. */
@media (width < 48rem) and (height < 40rem), (height < 30rem) {
  .note:has(.failure:empty) {
    display: none;
  }
}
</style>
