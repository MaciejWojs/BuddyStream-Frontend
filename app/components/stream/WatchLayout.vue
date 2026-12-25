<template>
  <div class="watch" :class="{ wide: !$slots.chat }">
    <div class="content">
      <slot name="video" />
      <div v-if="item" class="details">
        <div class="row">
          <h1>{{ item.title }}</h1>
          <ViewerCount v-if="'viewers' in item && item.status === 'live'" :count="item.viewers" />
        </div>
        <div class="row">
          <UserLink :owner="item.owner" :size="3.5">
            <p class="followers">{{ formatFollowers(item.followers) }}</p>
          </UserLink>
          <div class="actions">
            <slot name="actions" />
            <FollowButton :owner="item.owner" />
          </div>
        </div>
        <p class="description">
          <slot name="before-description" />
          {{ item.description }}
        </p>
      </div>
    </div>
    <slot name="chat" />
  </div>
</template>

<script setup lang="ts">
/** A video with its description, next to the chat if there is one. Fills the area beside the navigation. */
defineProps<{ item?: StreamDetails | RecordingDetails | null }>()
</script>

<style scoped>
.watch {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr) 21.5rem;
  height: calc(100vh - var(--header-height));
  /* Without the padding of the page. */
  margin: -2rem;
}

.wide {
  grid-template-columns: minmax(0, 1fr);
}

.content {
  overflow-y: auto;
}

.details {
  display: grid;
  gap: 1.25rem;
  padding: 1.5rem 2rem 2rem;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

h1 {
  overflow-wrap: anywhere;
}

.actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-text-muted);
}

.followers {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

.description {
  max-width: 42rem;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

@media (width < 60rem) {
  .watch {
    grid-template: auto 36rem / minmax(0, 1fr);
    height: auto;
  }

  .wide {
    grid-template-rows: auto;
  }

  .row {
    flex-wrap: wrap;
  }
}
</style>
