import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createUser } from './createUser'
import { FakeEventSource, stubServerEvents } from './stubServerEvents'

const { refresh } = vi.hoisted(() => ({ refresh: vi.fn() }))
mockNuxtImport('useRefresh', () => () => refresh)

async function openTab() {
  const heard: string[] = []
  const lost = vi.fn()
  const tab = await mountSuspended({
    setup() {
      useServerEvents('/events', { news: ({ data }) => heard.push(data) }, lost)
      return () => null
    }
  })
  await flushPromises()
  return { heard, lost, tab }
}

beforeEach(() => {
  stubServerEvents()
  useUserStore().user = createUser()
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

describe('useServerEvents', () => {
  it('has one connection for all tabs, which the next tab takes over', async () => {
    const [first, second] = [await openTab(), await openTab()]
    expect(FakeEventSource.all).toHaveLength(1)

    FakeEventSource.all[0]!.send('news', 'one')
    expect(first.heard).toEqual(['one'])
    await vi.waitFor(() => expect(second.heard).toEqual(['one']))

    first.tab.unmount()
    await vi.waitFor(() => expect(FakeEventSource.all).toHaveLength(2))
    expect(FakeEventSource.all[0]!.readyState).toBe(FakeEventSource.CLOSED)
    FakeEventSource.all[1]!.send('news', 'two')
    expect(second.heard).toEqual(['one', 'two'])
    expect(first.heard).toEqual(['one'])
    second.tab.unmount()
  })

  it('renews the session and connects again', async () => {
    const { lost, tab } = await openTab()
    FakeEventSource.all[0]!.fail()
    await flushPromises()

    expect(lost).toHaveBeenCalledOnce()
    expect(refresh).toHaveBeenCalledOnce()
    expect(FakeEventSource.all).toHaveLength(2)
    tab.unmount()
  })

  it('makes room for another tab after signing out', async () => {
    const { tab } = await openTab()
    refresh.mockRejectedValueOnce(Object.assign(new Error(), { status: 401, statusCode: 401 }))
    FakeEventSource.all[0]!.fail()
    await flushPromises()
    expect(FakeEventSource.all).toHaveLength(1)

    const next = await openTab()
    expect(FakeEventSource.all).toHaveLength(2)
    tab.unmount()
    next.tab.unmount()
  })
})
