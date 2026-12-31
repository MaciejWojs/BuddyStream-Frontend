import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AppSnackbar, ChatMessageList, ChatModeration, ChatPanel } from '#components'

import { createUser } from '../createUser'

const ROW = 60
const WINDOW = 600

const createSummary = (id: string): UserSummary => ({
  id,
  username: `nazwa-${id}`,
  avatar_key: null,
  avatar_placeholder: null
})
const createMessage = (id: string, authorId = 'author'): ChatMessage => ({
  id,
  author: createSummary(authorId),
  authorId,
  streamId: 'stream',
  body: `treść ${id}`,
  createdAt: '2026-12-23T20:00:00.000Z'
})
const createMessages = (count: number) => Array.from({ length: count }, (_, index) => createMessage(String(index)))

const viewerPermissions = { canDelete: false, canRestore: false, canBlock: false }
const moderatorPermissions = { canDelete: true, canRestore: true, canBlock: true }
const moderation = {
  restore: vi.fn(async () => {}),
  block: vi.fn(async () => '2026-12-23T21:00:00.000Z'),
  unblock: vi.fn(async () => {}),
  list: vi.fn()
}

let wrapper: VueWrapper

beforeEach(() => {
  useUserStore().user = createUser()
  // There is no layout here, and the list renders what fits.
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(WINDOW)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(ROW)
})
afterEach(() => {
  wrapper.unmount()
  vi.restoreAllMocks()
})

const getBodies = () => wrapper.findAll('.body').map(body => body.text())

describe('ChatMessageList', () => {
  it('renders only what fits, and leaves room for the rest', async () => {
    wrapper = await mountSuspended(ChatMessageList, {
      props: { messages: createMessages(1000) },
      slots: { default: ({ message }: { message: ChatMessage }) => message.body }
    })
    await flushPromises()

    const rows = wrapper.findAll('li')
    expect(rows.length).toBeGreaterThanOrEqual(WINDOW / ROW)
    expect(rows.length).toBeLessThan(30)

    const { paddingTop, paddingBottom } = (wrapper.get('ol').element as HTMLElement).style
    const height = parseFloat(paddingTop) + rows.length * ROW + parseFloat(paddingBottom)
    expect(height).toBe(1000 * ROW + 16)
  })
})

describe('ChatPanel', () => {
  const mountPanel = async (props: Partial<InstanceType<typeof ChatPanel>['$props']> = {}) => {
    wrapper = await mountSuspended(ChatPanel, {
      props: { messages: [], status: 'joined', permissions: viewerPermissions, ...props }
    })
    await flushPromises()
  }

  it('shows the messages with the names of their authors', async () => {
    await mountPanel({ messages: [createMessage('1'), createMessage('2', 'viewer')] })
    expect(getBodies()).toEqual(['treść 1', 'treść 2'])
    expect(wrapper.findAll('.author').map(author => author.text())).toEqual(['nazwa-author', 'nazwa-viewer'])
  })

  it('offers to try again when the connection failed', async () => {
    await mountPanel({ status: 'failed' })
    await wrapper.get('.notice button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('asks a guest to sign in', async () => {
    useUserStore().user = null
    await mountPanel()
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.get('.footer a').attributes('href')).toBe('/login')
  })

  it('tells a blocked user until when, in place of the form', async () => {
    await mountPanel({ blockedUntil: '2026-12-23T21:00:00.000Z' })
    expect(wrapper.find('[name=body]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Moderator zablokował ci pisanie')
  })

  it('sends a message and clears the field', async () => {
    const send = vi.fn(async () => {})
    await mountPanel({ send })
    const input = wrapper.get<HTMLInputElement>('[name=body]')
    await input.setValue('Cześć')
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(send).toHaveBeenCalledWith('Cześć'))
    await vi.waitFor(() => expect(input.element.value).toBe(''))
  })

  it('keeps a message that was refused, and says why', async () => {
    await mountPanel({ send: () => Promise.reject({ code: 'chat.rate_limited' }) })
    const input = wrapper.get<HTMLInputElement>('[name=body]')
    await input.setValue('Cześć')
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.get('[role=alert]').text()).toContain('Za szybko.'))
    expect(input.element.value).toBe('Cześć')
  })

  it('lets a viewer delete only the own messages', async () => {
    await mountPanel({ messages: [createMessage('1'), createMessage('2', 'viewer')], remove: async () => {} })
    const [other, own] = wrapper.findAll('li')
    expect(other!.find('button').exists()).toBe(false)
    expect(own!.findAll('button').map(button => button.attributes('aria-label'))).toEqual(['Usuń wiadomość'])
  })

  it('lets a moderator undo a deletion', async () => {
    const remove = vi.fn(async () => {})
    const snackbar = await mountSuspended(AppSnackbar)
    await mountPanel({ messages: [createMessage('1')], remove, permissions: moderatorPermissions, moderation })
    await wrapper.get('[aria-label="Usuń wiadomość"]').trigger('click')
    await flushPromises()
    expect(remove).toHaveBeenCalledWith(createMessage('1'))
    expect(snackbar.text()).toContain('Usunięto wiadomość.')

    await snackbar.get('.undo').trigger('click')
    await flushPromises()
    expect(moderation.restore).toHaveBeenCalledWith(createMessage('1'))
    expect(snackbar.text()).toContain('Przywrócono wiadomość.')
    expect(snackbar.find('.undo').exists()).toBe(false)
  })

  it('does not offer to undo once the chat is gone', async () => {
    const snackbar = await mountSuspended(AppSnackbar)
    await mountPanel({
      messages: [createMessage('1')],
      remove: async () => {},
      permissions: moderatorPermissions,
      moderation
    })
    await wrapper.get('[aria-label="Usuń wiadomość"]').trigger('click')
    await flushPromises()
    expect(snackbar.find('.undo').exists()).toBe(true)

    wrapper.unmount()
    await flushPromises()
    expect(snackbar.text()).toBe('')
  })

  it('gives and takes the tools of a moderator at once, and says so', async () => {
    await mountPanel({ messages: [createMessage('1')], remove: async () => {}, permissions: undefined, moderation })
    await wrapper.setProps({ permissions: viewerPermissions })
    expect(wrapper.text()).not.toContain('moderatorem')

    await wrapper.setProps({ permissions: moderatorPermissions })
    expect(wrapper.text()).toContain('Jesteś teraz moderatorem tego czatu.')
    expect(wrapper.findAll('li button')).toHaveLength(2)
    expect(wrapper.find('[aria-label=Moderacja]').exists()).toBe(true)

    await wrapper.setProps({ permissions: viewerPermissions })
    expect(wrapper.text()).toContain('Nie jesteś już moderatorem tego czatu.')
    expect(wrapper.find('li button').exists()).toBe(false)
    expect(wrapper.find('[aria-label=Moderacja]').exists()).toBe(false)
  })

  it('blocks the author for the chosen time', async () => {
    const snackbar = await mountSuspended(AppSnackbar)
    await mountPanel({ messages: [createMessage('1')], permissions: moderatorPermissions, moderation })
    await wrapper.get('[aria-label^="Zablokuj:"]').trigger('click')
    await wrapper.get('dialog [type=radio][value="3600"]').setValue()
    await wrapper.get('dialog form').trigger('submit')
    await flushPromises()

    expect(moderation.block).toHaveBeenCalledWith('author', 3600)
    expect(snackbar.text()).toContain('nazwa-author: blokada do')
    await snackbar.get('.undo').trigger('click')
    await flushPromises()
    expect(moderation.unblock).toHaveBeenCalledWith('author')
  })

  it('has no tools once the chat is closed', async () => {
    await mountPanel({
      messages: [createMessage('1')],
      remove: async () => {},
      permissions: moderatorPermissions,
      moderation,
      closedNote: 'Czat zamknięto.'
    })
    expect(wrapper.find('li button').exists()).toBe(false)
    expect(wrapper.get('p.footer').text()).toBe('Czat zamknięto.')
  })
})

describe('ChatModeration', () => {
  it('reads what can be undone each time it opens, and drops what was undone', async () => {
    moderation.list.mockResolvedValue({
      messages: [{ ...createMessage('1'), deletedAt: '2026-12-23T20:05:00.000Z', deletedBy: 'viewer' }],
      blocks: [
        { user: createSummary('author'), userId: 'author', blockedBy: 'viewer', expiresAt: '2026-12-23T21:00:00.000Z' }
      ]
    })
    wrapper = await mountSuspended(ChatModeration, {
      props: { permissions: moderatorPermissions, moderation }
    })
    await wrapper.get('[popover]').trigger('toggle', { newState: 'closed' })
    expect(moderation.list).not.toHaveBeenCalled()

    await wrapper.get('[popover]').trigger('toggle', { newState: 'open' })
    await flushPromises()
    expect(wrapper.findAll('li')).toHaveLength(2)

    await wrapper.get('[aria-label="Odblokuj: nazwa-author"]').trigger('click')
    await wrapper.get('[aria-label="Przywróć: treść 1"]').trigger('click')
    await flushPromises()
    expect(moderation.unblock).toHaveBeenCalledWith('author')
    expect(moderation.restore).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }))
    expect(wrapper.findAll('li')).toHaveLength(0)
  })
})
