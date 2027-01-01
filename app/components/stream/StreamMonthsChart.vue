<template>
  <div v-if="months">
    <p>{{ summary }}</p>
    <BaseChart
      v-if="months.length"
      :label="$t('statistics.lengthMonth')"
      :points
      :format="hours => formatLength(hours * HOUR_MS)"
    />
  </div>
</template>

<script setup lang="ts">
const { months } = defineProps<{ months: StreamMonth[] | null }>()

const { t } = useI18n()
const HOUR_MS = 60 * 60_000

/** The last 12 months, also those without streams. In hours, so that the axis has round steps. */
const points = computed(() => {
  const today = new Date()
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 11 + index)
    return {
      name: date.toLocaleDateString(getLanguage(), { month: 'short', year: 'numeric' }),
      value: (find(date)?.averageMs ?? 0) / HOUR_MS
    }
  })
})

const summary = computed(() => {
  const month = find(new Date())
  return month
    ? t('statistics.month', { length: formatLength(month.averageMs), streams: formatStreams(month.streams) })
    : t('statistics.noMonth')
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
