<template>
  <div v-if="months">
    <p>{{ summary }}</p>
    <BaseChart
      v-if="months.length"
      label="Średnia długość transmisji w miesiącu"
      :points
      :format="hours => formatLength(hours * HOUR_MS)"
    />
  </div>
</template>

<script setup lang="ts">
const { months } = defineProps<{ months: StreamMonth[] | null }>()

const HOUR_MS = 60 * 60_000

/** The last 12 months, also those without streams. In hours, so that the axis has round steps. */
const points = computed(() => {
  const today = new Date()
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 11 + index)
    return {
      name: date.toLocaleDateString('pl', { month: 'short', year: '2-digit' }),
      value: (find(date)?.averageMs ?? 0) / HOUR_MS
    }
  })
})

const summary = computed(() => {
  const month = find(new Date())
  return month
    ? `W tym miesiącu średnio ${formatLength(month.averageMs)}, ${formatStreams(month.streams)}.`
    : 'W tym miesiącu nie masz jeszcze zakończonych transmisji.'
})

function find(date: Date) {
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  return months?.find(({ month }) => month === key)
}
</script>

<style scoped>
p {
  margin-bottom: 1rem;
  color: var(--color-text-muted);
}
</style>
