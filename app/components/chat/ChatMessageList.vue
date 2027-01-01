<template>
  <div ref="scroller" class="scroll">
    <!-- Rows that come back while scrolling are not new, so they are not read out. -->
    <ol
      role="log"
      :aria-live="virtualizer.isAtEnd() ? 'polite' : 'off'"
      :aria-label="$t('chat.messages')"
      :style="{ paddingTop: `${before}px`, paddingBottom: `${after}px` }"
    >
      <li v-for="{ key, index } in rows" :key="String(key)" :ref="measure" :data-index="index">
        <slot :message="messages[index]!" />
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual'

/** Renders only the messages in view. Stays at the newest one until the user scrolls up. */
const { messages } = defineProps<{ messages: ChatMessage[] }>()

const PADDING = 8

const scroller = useTemplateRef('scroller')

const virtualizer = useVirtualizer(
  computed(() => {
    // Read here, so that every change to the array reaches the virtualizer.
    const ids = messages.map(({ id }) => id)
    return {
      count: ids.length,
      getItemKey: (index: number) => ids[index]!,
      getScrollElement: () => scroller.value,
      estimateSize: () => 60,
      overscan: 5,
      paddingStart: PADDING,
      paddingEnd: PADDING,
      anchorTo: 'end' as const,
      followOnAppend: true,
      scrollEndThreshold: 60
    }
  })
)

// The virtualizer can be a moment behind the messages.
const rows = computed(() => virtualizer.value.getVirtualItems().filter(({ index }) => index < messages.length))
const before = computed(() => rows.value[0]?.start ?? 0)
const after = computed(() => virtualizer.value.getTotalSize() - (rows.value.at(-1)?.end ?? 0))

const measure = (row: unknown) => virtualizer.value.measureElement(row as Element | null)

onMounted(async () => {
  // Only then does the virtualizer know its element.
  await nextTick()
  virtualizer.value.scrollToEnd()
})

// The keyboard of a phone makes the list lower, which must not hide the newest messages.
let atEnd = true
useEventListener(scroller, 'scroll', () => {
  atEnd = virtualizer.value.isAtEnd()
})
useResizeObserver(scroller, () => {
  if (atEnd) virtualizer.value.scrollToEnd()
})
</script>

<style scoped>
/* The virtualizer keeps the position itself. */
.scroll {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  overflow-anchor: none;
}

/* A short chat starts at the bottom, next to the form. */
ol {
  margin: auto 0 0;
  padding: 0 0.5rem;
  list-style: none;
}
</style>
