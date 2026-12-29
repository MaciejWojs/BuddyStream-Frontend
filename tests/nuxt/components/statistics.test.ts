import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { StreamMonthsChart } from '#components'
import StatisticsPage from '~/pages/studio/statistics.vue'

import { createUser } from '../createUser'
import { FakeEventSource, stubServerEvents } from '../stubServerEvents'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
mockNuxtImport('useSessionApi', () => () => createApi(api as unknown as typeof $fetch))

const statistics: LiveStatistics = {
  viewers: 40,
  chatters: 12,
  messagesPerMinute: 2.349,
  history: [{ minute: '2026-12-24T18:00:00.000Z', viewers: 40, messages: 3 }],
  topChatters: [{ user: { id: 'ada', username: 'ada', avatar_key: null, avatar_placeholder: null }, messages: 22 }]
}

async function receive(data: LiveStatistics | null) {
  FakeEventSource.all[0]!.send('statistics', JSON.stringify(data))
  await flushPromises()
}

beforeEach(() => {
  sessionStorage.clear()
  api.mockResolvedValue([{ month: '2026-12', averageMs: 5_400_000, streams: 2 }])
  stubServerEvents()
  useUserStore().user = createUser()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the statistics page', () => {
  it('waits for a stream, follows it and keeps the numbers after it ends', async () => {
    const page = await mountSuspended(StatisticsPage)
    await flushPromises()
    expect(FakeEventSource.all[0]!.url).toMatch(/\/statistics\/live$/)
    await receive(null)
    expect(page.text()).toContain('Pojawią się tu same, gdy zaczniesz nadawać.')

    await receive(statistics)
    expect(page.findAll('dd').map(value => value.text())).toEqual(['40', '12', '2,3'])
    expect(page.get('ol').text()).toContain('22 wiadomości')
    expect(page.text()).toContain('Na żywo')

    api.mockClear()
    await receive(null)
    expect(page.get('dd').text()).toBe('40')
    expect(page.text()).toContain('Ostatnia transmisja się skończyła.')
    expect(api).toHaveBeenCalledOnce()

    page.unmount()
    expect(FakeEventSource.all[0]!.readyState).toBe(FakeEventSource.CLOSED)
  })
})

it('counts a stream that ended while the connection was lost', async () => {
  const page = await mountSuspended(StatisticsPage)
  await flushPromises()
  await receive(statistics)
  // The browser connects again by itself.
  FakeEventSource.all[0]!.onerror!()
  await flushPromises()
  api.mockClear()

  await receive(null)
  expect(api).toHaveBeenCalledOnce()
  page.unmount()
})

describe('the statistics page opened again', () => {
  async function visit() {
    const page = await mountSuspended(StatisticsPage)
    await flushPromises()
    return page
  }

  it('shows the last numbers and charts before new ones come', async () => {
    const first = await visit()
    await receive(statistics)
    first.unmount()

    api.mockReturnValue(new Promise(() => {}))
    const again = await visit()
    expect(again.get('dd').text()).toBe('40')
    expect(again.findAll('table')).toHaveLength(3)
    expect(again.text()).toContain('Łączymy ze statystykami…')
    again.unmount()
  })

  it('does not show them to somebody else', async () => {
    const first = await visit()
    await receive(statistics)
    first.unmount()

    useUserStore().user = createUser({ id: 'somebody' })
    const other = await visit()
    expect(other.find('dd').exists()).toBe(false)
    other.unmount()
  })

  it('keeps the months when they cannot be read again', async () => {
    const first = await visit()
    first.unmount()
    api.mockRejectedValue(new Error('offline'))
    const again = await visit()
    expect(again.findAll('table')).toHaveLength(1)
    again.unmount()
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
