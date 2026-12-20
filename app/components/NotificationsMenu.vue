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
          <NotificationLink :stream :created-at :class="{ unread: !read }" @click="menu?.hidePopover()" />
        </li>
      </ul>
      <p v-else>Damy znać, gdy ktoś, kogo obserwujesz, zacznie nadawać.</p>
    </section>

    <div role="status">
      <div v-if="shown && latest" class="toast">
        <NotificationLink :key="latest.id" :stream="latest.stream" :created-at="latest.createdAt" @click="hide" />
        <IconButton icon="lucide:x" label="Zamknij" @click="hide" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { items, unread, latest, markAllRead } = useNotifications()
const menu = useTemplateRef('menu')

// They stay marked as new for as long as the list is open.
function onToggle(event: ToggleEvent) {
  if (event.newState === 'open') hide()
  else markAllRead()
}

// The message also stays in the list, so nothing is lost when it disappears.
const { isPending: shown, start: show, stop: hide } = useTimeoutFn(() => {}, 8000, { immediate: false })
watch(latest, show)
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

.unread {
  position: relative;
  background: var(--color-raised);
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

/* On the left, because on the right it would cover the form of the chat. */
.toast {
  position: fixed;
  left: 1.5rem;
  bottom: 1.5rem;
  display: flex;
  align-items: start;
  width: 22rem;
  padding: 0.5rem;
  border: 1px solid var(--color-line);
  border-radius: 1rem;
  background: var(--color-surface);
  box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 25%);
  white-space: normal;
}
</style>
