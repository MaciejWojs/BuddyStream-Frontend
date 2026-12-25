import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { StreamMonthsChart } from '#components'
import StatisticsPage from '~/pages/studio/statistics.vue'

import { createUser } from '../createUser'

const { getMonths } = vi.hoisted(() => ({ getMonths: vi.fn(async () => []) }))
mockNuxtImport('useStreamMonths', () => () => getMonths)

const statistics: LiveStatistics = {
  viewers: 40,
  chatters: 12,
  messagesPerMinute: 2.349,
  history: [{ minute: '2026-12-24T18:00:00.000Z', viewers: 40, messages: 3 }],
  topChatters: [{ user: { id: 'ada', username: 'ada', avatar_key: null, avatar_placeholder: null }, messages: 22 }]
}

const source = Object.assign(new EventTarget(), { url: '', close: vi.fn() })

async function receive(data: LiveStatistics | null) {
  source.dispatchEvent(new MessageEvent('statistics', { data: JSON.stringify(data) }))
  await flushPromises()
}

beforeEach(() => {
  vi.stubGlobal(
    'EventSource',
    vi.fn(function (url: string) {
      return Object.assign(source, { url })
    })
  )
  useUserStore().user = createUser()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the statistics page', () => {
  it('waits for a stream, follows it and keeps the numbers after it ends', async () => {
    const page = await mountSuspended(StatisticsPage)
    expect(source.url).toMatch(/\/statistics\/live$/)
    await receive(null)
    expect(page.text()).toContain('Pojawią się tu same, gdy zaczniesz nadawać.')

    await receive(statistics)
    expect(page.findAll('dd').map(value => value.text())).toEqual(['40', '12', '2,3'])
    expect(page.get('ol').text()).toContain('22 wiadomości')
    expect(page.text()).toContain('Na żywo')

    getMonths.mockClear()
    await receive(null)
    expect(page.get('dd').text()).toBe('40')
    expect(page.text()).toContain('Ostatnia transmisja się skończyła.')
    expect(getMonths).toHaveBeenCalledOnce()

    page.unmount()
    expect(source.close).toHaveBeenCalled()
  })
})

describe('StreamMonthsChart', () => {
  it('shows the last 12 months, also those without streams', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-24T12:00:00.000Z'), toFake: ['Date'] })
    const chart = await mountSuspended(StreamMonthsChart, {
      props: { months: [{ month: '2026-12', averageMs: 5_400_000, streams: 2 }] }
    })

    expect(chart.text()).toContain('W tym miesiącu średnio 1 godz. 30 min, 2 transmisje.')
    const values = chart.findAll('td').map(cell => cell.text())
    expect(values).toHaveLength(12)
    expect(values.slice(-2)).toEqual(['0 min', '1 godz. 30 min'])
  })
})
