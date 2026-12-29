<template>
  <BasePanel title="Zablokowane konta">
    <p class="note">Zablokowana osoba nie może się zalogować.</p>
    <ul v-if="items.length">
      <li v-for="user in items" :key="user.id">
        <UserLink :owner="user" :size="2.25" />
        <BaseIconButton icon="lucide:lock-open" :label="`Odblokuj konto: ${user.username}`" @click="release(user.id)" />
      </li>
    </ul>
    <p v-if="failure || error" class="failure" role="alert">
      {{ failure || 'Nie udało się pobrać zablokowanych kont. Odśwież stronę.' }}
    </p>

    <form novalidate @submit.prevent>
      <BaseField
        name="blockedUser"
        label="Nazwa użytkownika"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
      />
      <BaseConfirm
        type="submit"
        variant="danger"
        :title="`Zablokować konto ${values.blockedUser.trim()}?`"
        action="Zablokuj konto"
        :ready="isFilledIn"
        :confirm="submit"
        :messages
      >
        Ta osoba zostanie wszędzie wylogowana, a jej transmisja od razu się skończy. Konto możesz potem odblokować, ale
        przerwanej transmisji nie da się wznowić.
      </BaseConfirm>
    </form>
  </BasePanel>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

const { items, error, block, unblock } = useBlockedUsers()

const { values, validate, handleSubmit, resetForm } = useForm({
  validationSchema: blockUserSchema,
  initialValues: { blockedUser: '' }
})

async function isFilledIn() {
  const { valid } = await validate()
  return valid
}

const submit = handleSubmit(async ({ blockedUser }) => {
  await block(blockedUser)
  resetForm()
})

const unknown = 'Nie ma takiego użytkownika.'
const messages = {
  'user.block.protected': 'Nie można zablokować administratora.',
  // The account is blocked by then, but the video may go on.
  500: 'Nie wszystko się udało. Zablokuj to konto jeszcze raz.',
  404: unknown,
  422: unknown
}

const failure = ref('')

async function release(id: string) {
  failure.value = ''
  try {
    await unblock(id)
  } catch (error) {
    failure.value = describeApiError(error, {})
  }
}
</script>

<style scoped>
.note {
  margin-bottom: 0.75rem;
  color: var(--color-text-muted);
}

ul {
  display: grid;
  gap: 0.5rem;
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.failure {
  margin-bottom: 0.75rem;
  color: var(--color-error-text);
}
</style>
