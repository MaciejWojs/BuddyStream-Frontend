import { describe, expect, it } from 'vitest'

function createMessage(id: string, createdAt = '2026-12-23T20:00:00.000Z'): ChatMessage {
  const author = { id: 'author', username: 'autor', avatar_key: null, avatar_placeholder: null }
  return { id, author, authorId: author.id, streamId: 'stream', body: id, createdAt }
}

describe('addChatMessage', () => {
  it('lets go of the oldest message above the limit', () => {
    const messages = Array.from({ length: 200 }, (_, index) => createMessage(String(index)))
    addChatMessage(messages, createMessage('new'))

    expect(messages).toHaveLength(200)
    expect(messages[0]!.id).toBe('1')
    expect(messages.at(-1)!.id).toBe('new')
  })
})

describe('a message that is already there', () => {
  it('is not added again', () => {
    const messages = [createMessage('first')]
    addChatMessage(messages, createMessage('first'))
    expect(messages).toHaveLength(1)
  })
})

describe('insertChatMessage', () => {
  const first = createMessage('first', '2026-12-23T20:00:00.000Z')
  const middle = createMessage('middle', '2026-12-23T20:01:00.000Z')
  const last = createMessage('last', '2026-12-23T20:02:00.000Z')

  it.each([
    { restored: first, others: [middle, last] },
    { restored: middle, others: [first, last] },
    { restored: last, others: [first, middle] }
  ])('puts the $restored.id message back in its place', ({ restored, others }) => {
    const messages = [...others]
    insertChatMessage(messages, restored)
    expect(messages).toEqual([first, middle, last])
  })

  it('does not repeat a message that is already there', () => {
    const messages = [first, last]
    insertChatMessage(messages, { ...first })
    expect(messages).toEqual([first, last])
  })
})
