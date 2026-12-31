import { beforeEach, expect, it } from 'vitest'

import { createUser } from './createUser'

beforeEach(() => {
  localStorage.clear()
  useUserStore().user = null
  useUserStore().user = createUser()
  useWatchedRecordingsStore().items = []
})

it('remembers the last five, and only those that are worth continuing', () => {
  const { save, getPosition } = useWatchedRecordingsStore()
  for (const id of ['1', '2', '3', '4', '5', '6']) save(id, 60, 300)
  save('barely started', 5, 300)
  save('4', 299, 300)
  save('3', 90.7, 300)

  expect(useWatchedRecordingsStore().items.map(({ id }) => id)).toEqual(['3', '6', '5', '2'])
  expect(getPosition('3')).toBe(90)
  expect(getPosition('4')).toBe(0)
})

it('keeps a list for each user', async () => {
  const { save, getPosition } = useWatchedRecordingsStore()
  save('1', 60, 300)
  useUserStore().user = createUser({ id: 'next' })
  await nextTick()
  expect(getPosition('1')).toBe(0)

  useUserStore().user = createUser()
  await nextTick()
  expect(getPosition('1')).toBe(60)
})
