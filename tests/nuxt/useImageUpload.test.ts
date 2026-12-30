import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { NotificationsMenu } from '#components'

import { createUser } from './createUser'
import { FakeEventSource, stubServerEvents } from './stubServerEvents'

const image = { key: 'alerts/a', placeholder: 'data:' }

let menu: Awaited<ReturnType<typeof mountSuspended>>

beforeEach(() => {
  stubServerEvents()
  useUserStore().user = createUser()
})
afterEach(() => {
  // Otherwise it would pass on the events of the next test.
  menu.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/** The events come through the menu, as on every page. */
async function setup() {
  menu = await mountSuspended(NotificationsMenu)
  await flushPromises()
  return {
    processed: (context: object, result: object | null) =>
      FakeEventSource.all[0]!.send('image_processed', JSON.stringify({ context, image: result })),
    upload: useImageUpload()
  }
}

it('waits for its own image, also when it is ready before the answer', async () => {
  const { processed, upload } = await setup()
  const uploaded = upload({ kind: 'alert', alert: 'ban' }, async () => {
    processed({ kind: 'avatar' }, { ...image, key: 'avatars/a' })
    processed({ kind: 'alert', alert: 'follow' }, { ...image, key: 'alerts/b' })
    processed({ kind: 'alert', alert: 'ban' }, image)
  })
  await expect(uploaded).resolves.toEqual(image)
})

it('fails when the image cannot be read, or is not ready for too long', async () => {
  const { processed, upload } = await setup()
  const unreadable = upload({ kind: 'avatar' }, async () => processed({ kind: 'avatar' }, null))
  await expect(unreadable).rejects.toMatchObject({ data: { code: 'image.unreadable' } })

  vi.useFakeTimers()
  const late = expect(upload({ kind: 'avatar' }, async () => {})).rejects.toMatchObject({
    data: { code: 'image.late' }
  })
  await vi.advanceTimersByTimeAsync(60_000)
  await late
})
