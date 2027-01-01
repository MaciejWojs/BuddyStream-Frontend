<template>
  <div v-if="channel" class="channel">
    <header>
      <UserAvatar
        :name="channel.owner.username"
        :avatar-key="channel.owner.avatar_key"
        :placeholder="channel.owner.avatar_placeholder"
        :size="7.5"
      />
      <div>
        <h1>{{ channel.owner.username }}</h1>
        <p>{{ formatFollowers(channel.followers) }}</p>
      </div>
      <BaseButton v-if="own" to="/settings" variant="secondary" icon="lucide:sliders-horizontal">
        {{ $t('common.settings') }}
      </BaseButton>
      <FollowButton v-else :owner="channel.owner" />
    </header>

    <FeaturedStream v-if="channel.stream" :stream="channel.stream" :action="$t('channel.join')" variant="secondary">
      <ViewerCount :count="channel.stream.viewers" />
      <h2>{{ channel.stream.title }}</h2>
      <p>{{ channel.stream.description }}</p>
    </FeaturedStream>
    <BaseEmptyState
      v-else-if="own"
      icon="lucide:radio"
      :title="$t('channel.ownOffline')"
      :text="$t('channel.ownOfflineText')"
    >
      <BaseButton to="/studio" icon="lucide:radio">{{ $t('channel.prepare') }}</BaseButton>
    </BaseEmptyState>
    <BaseEmptyState v-else icon="lucide:radio" :title="$t('channel.offline')" :text="$t('channel.offlineText')" />

    <StreamGrid v-if="channel.recordings.length" :title="$t('common.recordings')" :items="channel.recordings" />
    <NoRecordings v-else />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const username = useRoute().params.username as string
const { user } = storeToRefs(useUserStore())
const own = computed(() => channel.value?.owner.id === user.value?.id)

const channels = useChannelsApi()
const { data: channel, error } = await useAsyncData(`channel-${username}`, () => channels.get(username))
if (!channel.value) {
  const failed = error.value && error.value.status !== 404
  throw createError({
    status: failed ? 500 : 404,
    message: failed ? t('channel.failed') : t('channel.notFound'),
    fatal: true
  })
}

usePolling(channel, () => channels.get(username))

useHead({ title: username })
</script>

<style scoped>
.channel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.5rem;
}

header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

header > div {
  flex: 1;
  min-width: 0;
}

h1 {
  font-size: 2.25rem;
  overflow-wrap: anywhere;
}

h2 {
  font-size: 1.75rem;
  overflow-wrap: anywhere;
}

p {
  color: var(--color-text-muted);
}

@media (width < 48rem) {
  header {
    flex-wrap: wrap;
    gap: 1rem;
  }

  header > .avatar {
    width: 5rem;
    height: 5rem;
  }

  header > div {
    flex-basis: 10rem;
  }

  header > .button {
    flex-basis: 100%;
  }
}

@media (width < 48rem), (height < 30rem) {
  .channel {
    gap: 1.5rem;
  }

  h1 {
    font-size: 1.75rem;
  }

  h2 {
    font-size: 1.25rem;
  }
}
</style>
