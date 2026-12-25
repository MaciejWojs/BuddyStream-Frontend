<template>
  <BasePanel :title>
    <slot />
    <ul v-if="items.length">
      <li v-for="user in items" :key="user.id">
        <UserLink :owner="user" :size="2.25" />
        <BaseIconButton
          icon="lucide:x"
          :label="`Usuń moderatora: ${user.username}`"
          @click="removeModerator(user.id)"
        />
      </li>
    </ul>
    <p v-else-if="error" class="failure" role="alert">Nie udało się pobrać moderatorów. Odśwież stronę.</p>
    <p v-if="failure" class="failure" role="alert">{{ failure }}</p>

    <form v-if="adding" novalidate @submit.prevent="submit">
      <BaseField
        name="moderator"
        label="Nazwa użytkownika"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        autofocus
      />
      <BaseButton type="submit" variant="secondary" :pending="isSubmitting">Dodaj</BaseButton>
    </form>
    <BaseButton v-else variant="outline" icon="lucide:plus" @click="adding = true">Dodaj moderatora</BaseButton>
  </BasePanel>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

defineProps<{ title: string }>()

const { items, error, add, remove } = useModerators()
const adding = ref(false)

const messages = {
  'role.assignment.user_not_found': 'Nie ma takiego użytkownika.',
  'role.assignment.already_exists': 'Ta osoba jest już moderatorem.',
  'role.streamer.self': 'Na swoim czacie masz już wszystkie uprawnienia.',
  // A name that nobody can have.
  422: 'Nie ma takiego użytkownika.'
}

const { handleSubmit, isSubmitting, setErrors, resetForm } = useForm({
  validationSchema: moderatorSchema,
  initialValues: { moderator: '' }
})

const submit = handleSubmit(async ({ moderator }) => {
  try {
    await add(moderator)
    resetForm()
    adding.value = false
  } catch (error) {
    setErrors({ moderator: describeApiError(error, messages) })
  }
})

const failure = ref('')

async function removeModerator(id: string) {
  failure.value = ''
  try {
    await remove(id)
  } catch (error) {
    failure.value = describeApiError(error, { 'role.assignment.not_found': '' })
  }
}
</script>

<style scoped>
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

form {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: end;
  gap: 0.75rem;
}

.failure {
  margin-bottom: 0.75rem;
  color: var(--color-error-text);
}

/* Lines the button up with the input, above the row of its error. */
form > .button {
  height: 3rem;
  margin-bottom: 1.5rem;
}
</style>
