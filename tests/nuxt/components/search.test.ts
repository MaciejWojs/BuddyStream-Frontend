import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { expect, it, vi } from 'vitest'

import Search from '~/pages/search.vue'

const { search } = vi.hoisted(() => ({ search: vi.fn() }))
mockNuxtImport('useSearch', () => () => search)

it('searches for the same words again after a failure', async () => {
  search.mockRejectedValueOnce({ status: 500 }).mockResolvedValueOnce({ channels: [], recordings: [], streams: [] })
  const wrapper = await mountSuspended(Search, { route: '/search?q=ada' })
  expect(wrapper.text()).toContain('Nie udało się wyszukać')

  await wrapper.get('button').trigger('click')
  await vi.waitFor(() => expect(wrapper.text()).toContain('Nic nie pasuje'))
})
