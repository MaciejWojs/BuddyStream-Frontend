import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { EndStream, StreamCard, StreamForm, StreamReactions, VideoPlayer } from '#components'

import { confirm } from '../confirm'

const player = vi.hoisted(() => ({
  addEventListener: vi.fn(),
  attachHTMLVideoElement: vi.fn(),
  delete: vi.fn(),
  getPosition: () => 0,
  load: vi.fn(),
  play: vi.fn(),
  seekTo: vi.fn(),
  setMuted: vi.fn(),
  setRebufferToLive: vi.fn(),
  setVolume: vi.fn()
}))
vi.mock('amazon-ivs-player', () => ({
  create: () => player,
  isPlayerSupported: true,
  PlayerEventType: {},
  PlayerState: {}
}))

const { get } = vi.hoisted(() => ({ get: vi.fn() }))
mockNuxtImport('useStreamsApi', () => () => ({ get }))

const recording: RecordingDetails = {
  id: 'recording',
  title: 'Noc w lesie',
  description: '',
  durationMs: 245_986,
  followers: 0,
  owner: { id: 'owner', username: 'marta', avatar_key: null, avatar_placeholder: null },
  playbackUrl: 'https://recordings.example/master.m3u8',
  startedAt: '2026-12-24T11:12:49.000Z',
  thumbnail_key: null,
  thumbnail_placeholder: null
}

const openReactions = (own: StreamReaction | null, react = vi.fn(async () => {})) =>
  mountSuspended(StreamReactions, { props: { reactions: { likes: 12, dislikes: 3, own }, react } })

describe('StreamCard', () => {
  it('plays a live stream without sound only while the pointer is over it', async () => {
    const { owner, playbackUrl } = recording
    const item = { id: 'live', title: 'Noc w lesie', owner, viewers: 7 } as LiveStream
    get.mockResolvedValue({ playbackUrl })
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
    const card = await mountSuspended(StreamCard, { props: { item } })
    expect(card.find('video').exists()).toBe(false)

    await card.trigger('mouseenter')
    await vi.waitFor(() => expect(card.find('video').exists()).toBe(true))
    expect(card.get('.preview').text()).toContain('7')
    await vi.waitFor(() => expect(player.load).toHaveBeenCalledWith(playbackUrl))
    expect(player.setMuted).toHaveBeenCalledWith(true)

    await card.trigger('mouseleave')
    expect(card.find('video').exists()).toBe(false)
    expect(player.delete).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})

describe('EndStream', () => {
  const open = async (end: () => Promise<unknown>) => {
    const wrapper = await mountSuspended(EndStream, { props: { end } })
    await wrapper.get('button').trigger('click')
    return { wrapper, dialog: wrapper.get('dialog') }
  }

  it('asks before it ends the stream', async () => {
    const end = vi.fn(async () => {})
    const { dialog, wrapper } = await open(end)
    expect(end).not.toHaveBeenCalled()
    expect(dialog.text()).toContain('klucz przestanie działać')

    await confirm(wrapper)
    await flushPromises()
    expect(end).toHaveBeenCalledOnce()
    expect(dialog.element).toHaveProperty('open', false)
  })

  it('stays open and says why the stream was not ended', async () => {
    const end = vi.fn().mockRejectedValue({ status: 409, data: { code: 'stream.status.not_live' } })
    const { dialog, wrapper } = await open(end)

    await confirm(wrapper)
    await flushPromises()
    expect(dialog.element).toHaveProperty('open', true)
    expect(dialog.get('[role=alert]').text()).toBe('Ta transmisja już się skończyła.')
  })
})

describe('StreamReactions', () => {
  it('shows the counts and the own reaction', async () => {
    const wrapper = await openReactions('like')
    const [like, dislike] = wrapper.findAll('button')

    expect(like!.attributes()).toMatchObject({ 'aria-label': 'Podoba mi się: 12', 'aria-pressed': 'true' })
    expect(dislike!.attributes()).toMatchObject({ 'aria-label': 'Nie podoba mi się: 3', 'aria-pressed': 'false' })
  })

  it('changes the reaction, and takes it back when clicked again', async () => {
    const react = vi.fn(async () => {})
    const wrapper = await openReactions('like', react)
    const [like, dislike] = wrapper.findAll('button')

    await dislike!.trigger('click')
    await flushPromises()
    await like!.trigger('click')
    expect(react.mock.calls).toEqual([['dislike'], [null]])
  })

  it('says why the reaction was refused', async () => {
    const react = vi.fn().mockRejectedValue({ code: 'chat.rate_limited' })
    const wrapper = await openReactions(null, react)
    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role=alert]').text()).toContain('Za szybko')
  })
})

describe('VideoPlayer', () => {
  it('moves a recording to the chosen position', async () => {
    // Like on the page, the parent holds the position.
    const onUpdate = vi.fn()
    const wrapper = await mountSuspended(VideoPlayer, {
      props: { item: recording, time: 0, 'onUpdate:time': onUpdate }
    })
    await vi.waitFor(() => expect(player.load).toHaveBeenCalledWith(recording.playbackUrl))

    await wrapper.get('input[type=range]').setValue(120)
    expect(player.seekTo).toHaveBeenCalledWith(120)
    expect(onUpdate).toHaveBeenCalledWith(120)
  })

  it('asks whether to continue where the user stopped', async () => {
    vi.clearAllMocks()
    useWatchedRecordingsStore().save(recording.id, 125.4, 245)
    const wrapper = await mountSuspended(VideoPlayer, { props: { item: recording } })
    await vi.waitFor(() => expect(player.load).toHaveBeenCalled())
    expect(player.play).not.toHaveBeenCalled()

    const button = wrapper.get('.resume button')
    expect(button.text()).toBe('Kontynuuj od 0:02:05')
    await button.trigger('click')
    expect(player.seekTo).toHaveBeenCalledWith(125)
    expect(player.play).toHaveBeenCalledOnce()

    await wrapper.get('video').trigger('play')
    expect(wrapper.find('.resume').exists()).toBe(false)
    wrapper.unmount()
  })

  it('keeps the position when the user leaves without an answer', async () => {
    useWatchedRecordingsStore().save(recording.id, 125, 245)
    const wrapper = await mountSuspended(VideoPlayer, { props: { item: recording } })
    wrapper.unmount()
    expect(useWatchedRecordingsStore().getPosition(recording.id)).toBe(125)
  })

  describe('with the keyboard', () => {
    async function openPlayer() {
      const wrapper = await mountSuspended(VideoPlayer, {
        props: { item: recording, time: 10 },
        attachTo: document.body
      })
      await vi.waitFor(() => expect(player.setVolume).toHaveBeenCalled())
      return wrapper
    }

    async function press(key: string, target: Element = document.body) {
      for (const type of ['keydown', 'keyup']) {
        target.dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true }))
      }
      await nextTick()
    }

    beforeEach(() => {
      localStorage.clear()
      vi.clearAllMocks()
    })

    it('mutes, and goes back and forward', async () => {
      const wrapper = await openPlayer()
      await press('m')
      expect(player.setMuted).toHaveBeenLastCalledWith(true)
      expect(wrapper.get<HTMLInputElement>('.volume').element.value).toBe('0')

      await press('ArrowRight')
      expect(player.seekTo).toHaveBeenLastCalledWith(15)
      wrapper.unmount()
    })

    it('leaves the keys to the field that somebody writes in', async () => {
      const wrapper = await openPlayer()
      const field = document.body.appendChild(document.createElement('input'))
      field.focus()
      await press('m', field)
      expect(player.setMuted).not.toHaveBeenCalledWith(true)
      field.remove()
      wrapper.unmount()
    })

    it('changes the volume only when the focus is in the player, and remembers it', async () => {
      const wrapper = await openPlayer()
      await press('ArrowDown')
      expect(player.setVolume).toHaveBeenLastCalledWith(1)

      const root = wrapper.get<HTMLElement>('.player').element
      root.focus()
      await press('ArrowDown', root)
      expect(player.setVolume).toHaveBeenLastCalledWith(0.95)
      wrapper.unmount()

      const again = await openPlayer()
      expect(player.setVolume).toHaveBeenLastCalledWith(0.95)
      again.unmount()
    })
  })
})

describe('StreamForm', () => {
  const saved = { title: 'Wieczór', description: 'Rozmowa' }

  it('changes a stream that is there already', async () => {
    const save = vi.fn(async () => {})
    const wrapper = await mountSuspended(StreamForm, { props: { stream: saved, save } })
    await wrapper.get('[name=title]').setValue('Noc')
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toContain('Zapisano.'))
    expect(save).toHaveBeenCalledWith({ title: 'Noc', description: 'Rozmowa' })
  })

  it('takes over a change from another tab, but not over what is being written', async () => {
    const wrapper = await mountSuspended(StreamForm, { props: { stream: saved, save: async () => {} } })
    const title = wrapper.get<HTMLInputElement>('[name=title]').element
    await wrapper.setProps({ stream: { ...saved, title: 'Noc' } })
    await vi.waitFor(() => expect(title.value).toBe('Noc'))

    await wrapper.get('[name=title]').setValue('Moje')
    await wrapper.setProps({ stream: { ...saved, title: 'Dzień' } })
    await flushPromises()
    expect(title.value).toBe('Moje')
  })

  it('says why a stream was not created', async () => {
    const save = vi.fn().mockRejectedValue({ status: 409, data: { code: 'stream.already_active' } })
    const wrapper = await mountSuspended(StreamForm, { props: { save } })
    await wrapper.get('[name=title]').setValue('Noc')
    await wrapper.get('[name=description]').setValue('Sowy')
    await wrapper.get('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.get('[role=status]').text()).toContain('Masz już przygotowaną transmisję.'))
  })
})
