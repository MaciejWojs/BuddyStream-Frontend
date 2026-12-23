<template>
  <AppPanel :title>
    <slot />
    <ul v-if="items.length">
      <li v-for="user in items" :key="user.id">
        <UserLink :owner="user" :size="2.25" />
        <IconButton icon="lucide:x" :label="`Usuń moderatora: ${user.username}`" @click="remove(user.id)" />
      </li>
    </ul>

    <form v-if="adding" novalidate @submit.prevent="submit">
      <FormField
        name="moderator"
        label="Nazwa użytkownika"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        autofocus
      />
      <AppButton type="submit" variant="secondary" :pending="isSubmitting">Dodaj</AppButton>
    </form>
    <AppButton v-else variant="outline" icon="lucide:plus" @click="adding = true">Dodaj moderatora</AppButton>
  </AppPanel>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

defineProps<{ title: string }>()

const { items, add, remove } = useModerators()
const adding = ref(false)

const { handleSubmit, isSubmitting, setErrors, resetForm } = useForm({
  validationSchema: moderatorSchema,
  initialValues: { moderator: '' }
})

const submit = handleSubmit(async ({ moderator }) => {
  if (!(await add(moderator))) return setErrors({ moderator: 'Nie ma takiego użytkownika.' })
  resetForm()
  adding.value = false
})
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

/* Lines the button up with the input, above the row of its error. */
form > .button {
  height: 3rem;
  margin-bottom: 1.5rem;
}
</style>
