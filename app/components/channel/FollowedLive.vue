<template>
  <!-- On a portrait phone the navigation has no room for the followed channels. -->
  <ul v-if="live.length" class="followed-live" :aria-label="$t('app.followed')">
    <li v-for="{ id, owner } in live" :key="id">
      <NuxtLink :to="`/streams/${id}`">
        <span class="ring">
          <UserAvatar
            :name="owner.username"
            :avatar-key="owner.avatar_key"
            :placeholder="owner.avatar_placeholder"
            :size="4"
          />
        </span>
        {{ owner.username }}
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
const { ids } = storeToRefs(useFollowingStore())
const { items: streams } = storeToRefs(useLiveStreamsStore())
// The store of followed channels is empty for a guest.
const live = computed(() => streams.value.filter(({ owner }) => ids.value.includes(owner.id)))
</script>

<style scoped>
.followed-live {
  display: none;
}

@media (width < 48rem) and (height >= 30rem) {
  /* Scrolls from one edge of the window to the other. */
  .followed-live {
    display: flex;
    gap: 0.75rem;
    margin: 0 calc(-1 * var(--page-padding));
    padding: 0.25rem var(--page-padding);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-padding-inline: var(--page-padding);
    scrollbar-width: none;
    list-style: none;
  }

  li {
    flex: none;
    width: 5rem;
  }

  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    color: var(--color-text);
    font-size: 0.8125rem;
    font-weight: 400;
    text-align: center;
    overflow-wrap: anywhere;
  }

  .ring {
    display: flex;
    padding: 0.1875rem;
    border: 2px solid var(--color-live);
    border-radius: 50%;
  }
}
</style>
