<template>
  <BaseButton
    v-if="owner.id !== user?.id"
    :variant="followed ? 'secondary' : 'primary'"
    :icon="followed ? 'lucide:check' : 'lucide:plus'"
    :title="followed ? 'Przestań obserwować' : undefined"
    @click="toggle"
  >
    {{ followed ? 'Obserwujesz' : 'Obserwuj' }}
  </BaseButton>
</template>

<script setup lang="ts">
const { owner } = defineProps<{ owner: UserSummary }>()

const { user } = storeToRefs(useUserStore())
const following = useFollowingStore()
const followed = computed(() => !!user.value && following.ids.includes(owner.id))

const { show } = useSnackbar()

async function toggle() {
  if (!user.value) return navigateTo('/login')
  const action = followed.value ? 'przestać obserwować' : 'zaobserwować'
  try {
    await following.toggle(owner)
  } catch {
    show(`Nie udało się ${action} kanału ${owner.username}. Spróbuj ponownie.`)
  }
}
</script>
