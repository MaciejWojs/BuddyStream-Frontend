<template>
  <BasePanel :title>
    <slot />
    <ul v-if="items.length">
      <li v-for="user in items" :key="user.id">
        <UserLink :owner="user" :size="2.25" />
        <BaseIconButton
          icon="lucide:x"
          :label="$t('moderators.remove', { name: user.username })"
          @click="removeModerator(user)"
        />
      </li>
    </ul>
    <p v-if="error" class="failure" role="alert">{{ $t('moderators.failed') }}</p>

    <form v-if="adding" novalidate @submit.prevent="submit">
      <BaseField
        name="moderator"
        :label="$t('common.username')"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        autofocus
      />
      <BaseButton type="submit" variant="secondary" :pending="isSubmitting">{{ $t('common.add') }}</BaseButton>
    </form>
    <BaseButton v-else variant="outline" icon="lucide:plus" @click="adding = true">{{
      $t('moderators.add')
    }}</BaseButton>
  </BasePanel>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

defineProps<{ title: string }>()

const { t } = useI18n()
const { items, error, add, remove } = useModerators()
const adding = ref(false)

const messages = computed(() => ({
  'role.assignment.user_not_found': t('errors.unknownUser'),
  'role.assignment.already_exists': t('moderators.exists'),
  'role.streamer.self': t('moderators.self'),
  // A name that nobody can have.
  422: t('errors.unknownUser')
}))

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
    setErrors({ moderator: describeApiError(error, messages.value) })
  }
})

const { announce } = useSnackbar()
const describe = (error: unknown) => describeApiError(error, messages.value)

const removeModerator = (user: UserSummary) =>
  announce(t('moderators.removed', { name: user.username }), remove(user), {
    describe,
    undo: () => announce(t('moderators.restored', { name: user.username }), add(user.username), { describe })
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

.failure {
  margin-bottom: 0.75rem;
  color: var(--color-error-text);
}

/* Lines the button up with the input, above the row of its error. */
form > .button {
  height: 3rem;
  margin-bottom: 1.5rem;
}

@media (width < 48rem), (height < 30rem) {
  li :deep(.user) {
    overflow-wrap: anywhere;
  }

  li :deep(a) {
    white-space: normal;
  }
}
</style>
