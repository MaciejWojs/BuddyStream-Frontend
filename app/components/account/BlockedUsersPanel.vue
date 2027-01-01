<template>
  <BasePanel :title="$t('blocked.title')">
    <p class="note">{{ $t('blocked.text') }}</p>
    <ul v-if="items.length">
      <li v-for="user in items" :key="user.id">
        <UserLink :owner="user" :size="2.25" />
        <BaseIconButton
          icon="lucide:lock-open"
          :label="$t('blocked.unblock', { name: user.username })"
          @click="release(user)"
        />
      </li>
    </ul>
    <p v-if="error" class="failure" role="alert">{{ $t('blocked.failed') }}</p>

    <form novalidate @submit.prevent>
      <BaseField
        name="blockedUser"
        :label="$t('common.username')"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
      />
      <BaseConfirm
        type="submit"
        variant="danger"
        :title="$t('blocked.ask', { name: values.blockedUser.trim() })"
        :action="$t('blocked.block')"
        :ready="isFilledIn"
        :confirm="submit"
        :messages
      >
        {{ $t('blocked.warning') }}
      </BaseConfirm>
    </form>
  </BasePanel>
</template>

<script setup lang="ts">
import { useForm } from 'vee-validate'

const { t } = useI18n()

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

const messages = computed(() => ({
  'user.block.protected': t('blocked.protected'),
  // The account is blocked by then, but the video may go on.
  500: t('blocked.partly'),
  404: t('errors.unknownUser'),
  422: t('errors.unknownUser')
}))

const { announce } = useSnackbar()
const describe = (error: unknown) => describeApiError(error, messages.value)

const release = (user: UserSummary) =>
  announce(t('blocked.unblocked', { name: user.username }), unblock(user), {
    describe,
    undo: () => announce(t('blocked.blockedAgain', { name: user.username }), block(user.username), { describe })
  })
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

@media (width < 48rem), (height < 30rem) {
  li {
    gap: 0.5rem;
  }

  /* A hit area of 44px that takes no room, and a long name in full. */
  li :deep(a) {
    margin-block: -0.625rem;
    padding-block: 0.625rem;
    overflow-wrap: anywhere;
    white-space: normal;
  }
}
</style>
