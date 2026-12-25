<template>
  <BaseButton
    v-if="owner.id !== user?.id"
    :variant="followed ? 'secondary' : 'primary'"
    :icon="followed ? 'lucide:check' : 'lucide:plus'"
    :title="followed ? 'Przestań obserwować' : undefined"
    @click="user ? following.toggle(owner.id) : navigateTo('/login')"
  >
    {{ followed ? 'Obserwujesz' : 'Obserwuj' }}
  </BaseButton>
</template>

<script setup lang="ts">
const { owner } = defineProps<{ owner: UserSummary }>()

const { user } = storeToRefs(useUserStore())
const following = useFollowingStore()
const followed = computed(() => !!user.value && following.ids.includes(owner.id))
</script>
