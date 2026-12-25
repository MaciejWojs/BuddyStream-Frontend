<template>
  <figure>
    <ClientOnly>
      <VChart :option autoresize aria-hidden="true" />
    </ClientOnly>
    <table class="visually-hidden">
      <caption>
        {{
          label
        }}
      </caption>
      <tbody>
        <tr v-for="point in points" :key="point.name">
          <th scope="row">{{ point.name }}</th>
          <td>{{ format(point.value) }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<script setup lang="ts">
/** One series over time. The table says the same to screen readers. */
const {
  points,
  type = 'bar',
  format = formatNumber
} = defineProps<{
  label: string
  points: { name: string; value: number }[]
  type?: 'bar' | 'line'
  format?: (value: number) => string
}>()

const text = { color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)', fontSize: 12 }

const option = computed<ECOption>(() => ({
  animation: false,
  grid: { top: 12, right: 8, bottom: 8, left: 12, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: type === 'line' ? 'line' : 'none', lineStyle: { color: 'var(--color-field-line)' } },
    backgroundColor: 'var(--color-surface)',
    borderColor: 'var(--color-line)',
    textStyle: { ...text, color: 'var(--color-text)' },
    valueFormatter: value => format(value as number)
  },
  xAxis: {
    type: 'category',
    data: points.map(({ name }) => name),
    axisLabel: { ...text, hideOverlap: true },
    axisLine: { lineStyle: { color: 'var(--color-line)' } },
    axisTick: { show: false }
  },
  yAxis: {
    type: 'value',
    minInterval: 1,
    splitNumber: 3,
    axisLabel: { ...text, formatter: format },
    splitLine: { lineStyle: { color: 'var(--color-line)' } }
  },
  series: {
    type,
    data: points.map(({ value }) => value),
    color: 'var(--color-brand)',
    // It would compute a lighter colour, which it cannot do with a variable.
    emphasis: { disabled: true },
    ...(type === 'line'
      ? { showSymbol: points.length === 1, symbolSize: 8, lineStyle: { width: 2 } }
      : { barMaxWidth: 32, barCategoryGap: '25%', itemStyle: { borderRadius: [4, 4, 0, 0] } })
  }
}))
</script>

<style scoped>
figure {
  position: relative;
  height: 14rem;
  margin: 0;
}
</style>
