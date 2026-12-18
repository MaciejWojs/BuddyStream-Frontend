<template>
  <div>
    <IconButton
      icon="lucide:bell"
      :label="unread ? `Powiadomienia, nowe: ${unread}` : 'Powiadomienia'"
      popovertarget="notifications"
    >
      <span v-if="unread" class="dot" />
    </IconButton>

    <section id="notifications" ref="menu" popover aria-label="Powiadomienia" @toggle="onToggle">
      <h2>Powiadomienia</h2>
      <ul v-if="items.length">
        <li v-for="{ id, read, createdAt, stream } in items" :key="id">
          <NuxtLink :to="`/streams/${stream.id}`" :class="{ unread: !read }" @click="menu?.hidePopover()">
            <UserAvatar
              :name="stream.owner.username"
              :avatar-key="stream.owner.avatar_key"
              :placeholder="stream.owner.avatar_placeholder"
            />
            <span>
              <strong>{{ stream.owner.username }} jest na żywo</strong>
              <span class="title">{{ stream.title }}</span>
              <RelativeTime :datetime="createdAt" />
            </span>
          </NuxtLink>
        </li>
      </ul>
      <p v-else>Damy znać, gdy ktoś, kogo obserwujesz, zacznie nadawać.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
const { items, unread, markAllRead } = useNotifications()
const menu = useTemplateRef('menu')

// They stay marked as new for as long as the list is open.
function onToggle(event: ToggleEvent) {
  if (event.newState === 'closed') markAllRead()
}
</script>

<style scoped>
.dot {
  position: absolute;
  top: 0.625rem;
  right: 0.625rem;
  width: 0.625rem;
  height: 0.625rem;
  border: 2px solid var(--color-background);
  border-radius: 50%;
  background: var(--color-brand-text);
}

[popover] {
  inset: 4.75rem 1.5rem auto auto;
  width: 25rem;
  max-height: calc(100vh - 6rem);
  padding: 0.5rem;
  border: 1px solid var(--color-line);
  border-radius: 1rem;
  background: var(--color-surface);
  color: var(--color-text);
}

h2,
p {
  padding: 0.75rem;
}

p {
  color: var(--color-text-muted);
}

ul {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

a {
  position: relative;
  display: flex;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: var(--radius);
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 400;
}

a:hover,
.unread {
  background: var(--color-raised);
  text-decoration: none;
}

.unread::after {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--color-brand);
  content: '';
}

strong {
  display: block;
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 600;
}

.title {
  display: block;
  font-size: 0.9375rem;
}
</style>
