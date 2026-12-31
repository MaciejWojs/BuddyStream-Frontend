import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { useForm } from 'vee-validate'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BaseButton, BaseConfirm, BaseCopyField, BaseField, BaseImagePicker } from '#components'

describe('BaseButton', () => {
  it('is a link when it has an address', async () => {
    const wrapper = await mountSuspended(BaseButton, { props: { to: '/studio' }, slots: { default: () => 'Nadawaj' } })
    expect(wrapper.get('a').attributes('href')).toBe('/studio')
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('cannot be clicked again while it is pending', async () => {
    const wrapper = await mountSuspended(BaseButton, { props: { pending: true } })
    expect(wrapper.get('button').attributes()).toMatchObject({ disabled: '', 'aria-busy': 'true', type: 'button' })
  })
})

describe('BaseField', () => {
  // vee-validate waits a few milliseconds before it validates.
  const validated = () => new Promise(resolve => setTimeout(resolve, 30))

  const Form = {
    components: { BaseField },
    setup: () => useForm({ validationSchema: usernameSchema, initialValues: { username: '' } }),
    template: '<BaseField name="username" label="Nazwa" hint="Widoczna dla innych" />'
  }

  it('waits with an error until the user leaves the field', async () => {
    const wrapper = await mountSuspended(Form)
    const input = wrapper.get('input')

    await input.setValue('ab')
    await validated()
    expect(input.attributes('aria-invalid')).toBe('false')

    await input.trigger('blur')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Nazwa musi mieć co najmniej 3 znaki.'))
    expect(input.attributes()).toMatchObject({
      'aria-invalid': 'true',
      'aria-describedby': 'username-hint username-error'
    })

    await input.setValue('abc')
    await vi.waitFor(() => expect(input.attributes('aria-invalid')).toBe('false'))
  })

  it('does not complain about a field that was only visited', async () => {
    const wrapper = await mountSuspended(Form)
    await wrapper.get('input').trigger('blur')
    await validated()
    expect(wrapper.get('input').attributes('aria-invalid')).toBe('false')
  })
})

describe('BaseCopyField', () => {
  it('hides a secret', async () => {
    const wrapper = await mountSuspended(BaseCopyField, { props: { label: 'Klucz', value: 'sk_1', secret: true } })
    expect(wrapper.get('input').attributes('type')).toBe('password')

    await wrapper.setProps({ secret: false })
    expect(wrapper.get('input').attributes('type')).toBe('text')
  })
})

describe('BaseImagePicker', () => {
  const image = new File(['image'], 'avatar.png', { type: 'image/png' })

  async function pick(upload: (image: File) => Promise<unknown>) {
    // The input for the file is never a part of the page.
    const createElement = vi.spyOn(document, 'createElement')
    const wrapper = await mountSuspended(BaseImagePicker, { props: { upload } })
    await wrapper.get('button').trigger('click')
    const input = createElement.mock.results
      .map(({ value }) => value as HTMLInputElement)
      .findLast(element => element.type === 'file')!
    createElement.mockRestore()

    Object.defineProperty(input, 'files', { value: [image] })
    input.dispatchEvent(new Event('change'))
    await nextTick()
    return wrapper
  }

  it('is pending until the image is uploaded', async () => {
    const { promise, resolve } = Promise.withResolvers<void>()
    const upload = vi.fn(() => promise)
    const wrapper = await pick(upload)

    expect(upload).toHaveBeenCalledWith(image)
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()

    resolve()
    await flushPromises()
    expect(wrapper.get('button').attributes('disabled')).toBeUndefined()
    expect(wrapper.get('[role=alert]').text()).toBe('')
  })

  it('says when the backend cannot read the image', async () => {
    const wrapper = await pick(() => Promise.reject({ status: 422 }))
    await flushPromises()
    expect(wrapper.get('[role=alert]').text()).toContain('Nie udało się odczytać tego zdjęcia.')
  })
})

describe('BaseConfirm', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  async function ask() {
    const confirm = vi.fn(async () => {})
    const wrapper = await mountSuspended(BaseConfirm, { props: { title: 'Usunąć?', action: 'Usuń', confirm } })
    await wrapper.get('button').trigger('click')
    return { confirm, wrapper, button: wrapper.get('dialog .hold') }
  }

  it.each([
    ['pointer', 'pointerdown', 'pointerup'],
    ['keyboard', 'keydown.enter', 'keyup.enter']
  ])('acts only after the button is held with the %s', async (_name, press, release) => {
    const { button, confirm } = await ask()

    await button.trigger(press)
    vi.advanceTimersByTime(1900)
    await button.trigger(release)
    vi.advanceTimersByTime(5000)
    expect(confirm).not.toHaveBeenCalled()

    await button.trigger(press)
    vi.advanceTimersByTime(2000)
    expect(confirm).toHaveBeenCalledOnce()
  })

  it('can be double-clicked by those who cannot hold it', async () => {
    const { button, confirm } = await ask()
    await button.trigger('click')
    expect(confirm).not.toHaveBeenCalled()

    await button.trigger('dblclick')
    expect(confirm).toHaveBeenCalledOnce()
  })

  it('does not act after the dialog is closed', async () => {
    const { button, confirm, wrapper } = await ask()
    await button.trigger('pointerdown')
    await wrapper.get('dialog').trigger('close')
    vi.advanceTimersByTime(5000)
    expect(confirm).not.toHaveBeenCalled()
  })
})
