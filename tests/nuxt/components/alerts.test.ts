import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { expect, it, vi } from 'vitest'

import { AlertForm } from '#components'

const { change } = vi.hoisted(() => ({ change: vi.fn(async () => {}) }))
mockNuxtImport('useAlertsApi', () => () => ({ change }))

const alert: Alert = {
  kind: 'follow',
  enabled: true,
  message: '{nick} obserwuje kanał',
  image_key: null,
  sound_key: null,
  volume: 100
}

it.each([
  ['the text', 'input#follow', 'Witaj!'],
  ['the volume', 'input[type=range]', 250],
  ['the checkbox', 'input[type=checkbox]', false]
])('AlertForm stops saying that it is saved after a change of %s', async (_, input, value) => {
  const wrapper = await mountSuspended(AlertForm, { props: { alert } })
  const status = wrapper.get('[role=status]')
  await wrapper.get('form').trigger('submit')
  await vi.waitFor(() => expect(status.text()).toBe('Zapisano.'))

  await wrapper.get(input).setValue(value)
  expect(status.text()).toBe('')
})
