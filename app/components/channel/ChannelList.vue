<template>
  <section>
    <h2>{{ title }}</h2>
    <ul>
      <li v-for="{ owner, followers } in channels" :key="owner.id">
        <UserLink :owner>
          <p>{{ formatFollowers(followers) }}</p>
        </UserLink>
        <FollowButton :owner />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string; channels: ChannelSummary[] }>()
</script>

<style scoped>
ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(22rem, 100%), 1fr));
  gap: 1rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1rem;
  background: var(--color-surface);
}

p {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

@media (width < 48rem), (height < 30rem) {
  /* The whole card opens the channel. */
  li {
    position: relative;
    flex-wrap: wrap;
  }

  li > .user {
    flex: 1 1 11rem;
  }

  li :deep(.user a) {
    overflow-wrap: anywhere;
    white-space: normal;
  }

  li :deep(.user a)::after {
    position: absolute;
    inset: 0;
    border-radius: 1rem;
    content: '';
  }

  li > .button {
    position: relative;
  }
}
</style>
