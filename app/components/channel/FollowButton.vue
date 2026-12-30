<template>
  <BaseButton
    v-if="owner.id !== user?.id"
    :variant="followed ? 'secondary' : 'primary'"
    :icon="followed ? 'lucide:check' : 'lucide:plus'"
    :title="followed ? $t('channel.unfollow') : undefined"
    @click="toggle"
  >
    {{ followed ? $t('channel.followed') : $t('channel.follow') }}
  </BaseButton>
</template>

<script setup lang="ts">
const { owner } = defineProps<{ owner: UserSummary }>()

const { t } = useI18n()
const { user } = storeToRefs(useUserStore())
const following = useFollowingStore()
const followed = computed(() => !!user.value && following.ids.includes(owner.id))

const { show } = useSnackbar()

async function toggle() {
  if (!user.value) return navigateTo('/login')
  const failure = followed.value ? 'channel.unfollowFailed' : 'channel.followFailed'
  try {
    await following.toggle(owner)
  } catch {
    show(t(failure, { name: owner.username }))
  }
}
</script>
