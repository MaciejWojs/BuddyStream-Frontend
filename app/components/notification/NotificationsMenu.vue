<template>
  <div>
    <BaseIconButton
      icon="lucide:bell"
      :label="unread ? $t('notifications.unread', { count: unread }) : $t('notifications.title')"
      popovertarget="notifications"
    >
      <span v-if="unread" class="dot" />
    </BaseIconButton>

    <section id="notifications" ref="menu" popover :aria-label="$t('notifications.title')" @toggle="onToggle">
      <h2>{{ $t('notifications.title') }}</h2>
      <ul v-if="items.length">
        <li v-for="{ isRead, ...stream } in items" :key="stream.streamId">
          <NotificationLink v-bind="stream" :class="{ unread: !isRead }" @click="menu?.hidePopover()" />
        </li>
      </ul>
      <p v-else>{{ $t('notifications.none') }}</p>
    </section>

    <div ref="toast" role="status">
      <div v-if="shown && latest" class="toast">
        <NotificationLink :key="latest.streamId" v-bind="latest" @click="hide" />
        <BaseIconButton icon="lucide:x" :label="$t('common.close')" @click="hide" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { load, markAllRead } = useNotificationsStore()
const { items, unread, latest } = storeToRefs(useNotificationsStore())
onMounted(load)
useUserEvents()
const menu = useTemplateRef('menu')

// They stay marked as new for as long as the list is open.
function onToggle(event: ToggleEvent) {
  if (event.newState === 'open') hide()
  else markAllRead()
}

// The message also stays in the list, so nothing is lost when it disappears.
const { shown, show, hide } = useToast(useTemplateRef('toast'), 8000)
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
  max-width: calc(100vw - 1rem);
  max-height: calc(100dvh - 6rem);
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
}

@media (width < 48rem), (height < 30rem) {
  [popover] {
    inset: calc(4rem + env(safe-area-inset-top)) 0.5rem auto auto;
  }

  /* Above the bar with the links. */
  .toast {
    left: 0.5rem;
    bottom: calc(4.5rem + env(safe-area-inset-bottom));
    width: min(22rem, calc(100vw - 1rem));
  }
}
</style>
