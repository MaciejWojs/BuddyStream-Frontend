<template>
  <section class="chat" aria-label="Czat">
    <h2>Czat</h2>

    <div class="scroll">
      <ol v-if="status === 'joined' && messages.length" role="log" aria-label="Wiadomości">
        <ChatMessageItem
          v-for="message in messages"
          :key="message.id"
          :message
          v-bind="getAuthor(message.authorId)"
          @remove="removeMessage(message.id)"
        />
      </ol>
      <div v-else class="notice" role="status">
        <p>{{ notices[status] }}</p>
        <AppButton v-if="status === 'not_live' || status === 'failed'" variant="secondary" @click="emit('retry')">
          Sprawdź ponownie
        </AppButton>
      </div>
    </div>

    <form novalidate @submit.prevent="submit">
      <div class="control">
        <input
          v-model="body"
          name="body"
          aria-label="Wiadomość"
          placeholder="Napisz wiadomość"
          autocomplete="off"
          enterkeyhint="send"
          :disabled="status !== 'joined'"
          :aria-invalid="!!failure"
          aria-describedby="chat-note"
        >
        <button type="submit" aria-label="Wyślij" title="Wyślij" :disabled="status !== 'joined' || isSubmitting">
          <Icon name="lucide:send" size="1.25rem" aria-hidden="true" />
        </button>
      </div>
      <p id="chat-note" class="note">
        <span class="failure" role="alert">{{ failure }}</span>
        <span>{{ body.length }} z {{ CHAT_MESSAGE_LIMIT }} znaków</span>
      </p>
    </form>
  </section>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

type Chat = ReturnType<typeof useChat>

const { messages, status, send, remove } = defineProps<{
  messages: ChatMessage[]
  status: Chat['status']['value']
  send: Chat['send']
  remove: Chat['remove']
}>()
const emit = defineEmits<{ retry: [] }>()

const { user } = storeToRefs(useUserStore())

const notices = {
  connecting: 'Łączymy z czatem…',
  joined: 'Nikt jeszcze nic nie napisał.',
  not_live: 'Czat otworzy się, gdy transmisja ruszy.',
  not_found: 'Nie ma takiej transmisji.',
  failed: 'Nie udało się połączyć z czatem.'
}

// Messages carry only the id of their author, and the backend has no way yet to look up a name.
function getAuthor(id: string) {
  return id === user.value?.id
    ? { author: user.value.username, avatarKey: user.value.avatar_key, placeholder: user.value.avatar_placeholder, removable: true }
    : { author: `Widz ${id.slice(-4)}` }
}

const { handleSubmit, defineField, errors, isSubmitting, resetForm } = useForm({
  validationSchema: chatMessageSchema,
  initialValues: { body: '' }
})
const [body] = defineField('body', { validateOnModelUpdate: false })
const sendFailure = ref('')
const failure = computed(() => errors.value.body || sendFailure.value)
watch(body, () => { sendFailure.value = '' })

function describe(error: unknown) {
  return (error as { code?: string }).code === 'chat.rate_limited'
    ? 'Piszesz za szybko. Odczekaj chwilę.'
    : 'Nie udało się. Spróbuj ponownie.'
}

const submit = handleSubmit(async (values) => {
  try {
    await send(values.body)
    resetForm()
  } catch (error) {
    sendFailure.value = describe(error)
  }
})

async function removeMessage(id: string) {
  try {
    await remove(id)
  } catch (error) {
    sendFailure.value = describe(error)
  }
}
</script>

<style scoped>
.chat {
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--color-line);
  background: var(--color-surface);
}

h2 {
  padding: 1rem;
  border-bottom: 1px solid var(--color-line);
}

/* Reversed, so that the browser keeps it scrolled to the newest message. */
.scroll {
  display: flex;
  flex: 1;
  flex-direction: column-reverse;
  min-height: 0;
  overflow-y: auto;
}

ol {
  margin: 0;
  padding: 0.5rem;
  list-style: none;
}

.notice {
  display: grid;
  justify-items: center;
  gap: 1rem;
  margin: auto;
  padding: 1rem;
  color: var(--color-text-muted);
  text-align: center;
}

form {
  padding: 1rem;
  border-top: 1px solid var(--color-line);
}

.control {
  position: relative;
}

input {
  width: 100%;
  height: 3rem;
  padding: 0 3.25rem 0 1rem;
  border: 1px solid var(--color-field-line);
  border-radius: var(--radius);
  background: var(--color-background);
  color: inherit;
  font: inherit;
}

input::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}

input[aria-invalid='true'] {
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

input:disabled,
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
</style>
