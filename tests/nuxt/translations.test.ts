import { describe, expect, it } from 'vitest'

import en from '~~/i18n/locales/en.json?raw'
import pl from '~~/i18n/locales/pl.json?raw'

type Texts = { [key: string]: string | Texts }

/** Each key with the names that its text fills in. */
function list(texts: Texts, prefix = ''): string[] {
  return Object.entries(texts).flatMap(([key, text]) => {
    if (typeof text !== 'string') return list(text, `${prefix}${key}.`)
    const names = new Set(Array.from(text.matchAll(/\{(\w+)\}/g), match => match[1]))
    return `${prefix}${key} ${[...names].sort().join()}`
  })
}

describe('translations', () => {
  it('have the same texts in both languages', () => {
    expect(list(JSON.parse(en))).toEqual(list(JSON.parse(pl)))
  })

  it.each([
    [0, '0 transmisji'],
    [1, '1 transmisja'],
    [2, '2 transmisje'],
    [5, '5 transmisji'],
    [12, '12 transmisji'],
    [22, '22 transmisje'],
    [1284, '1 284 transmisje']
  ])('put the noun after %i in the right Polish form', (count, text) => {
    expect(formatStreams(count).replace(/\s/g, ' ')).toBe(text)
  })

  it('follow the chosen language', async () => {
    const { setLocale } = useNuxtApp().$i18n
    await setLocale('en')
    expect(formatStreams(1)).toBe('1 stream')
    expect(formatStreams(1284)).toBe('1,284 streams')
    expect(streamSchema.safeParse({ title: '', description: 'x' }).error!.issues[0]!.message).toBe('Enter a title.')
    await setLocale('pl')
    expect(streamSchema.safeParse({ title: '', description: 'x' }).error!.issues[0]!.message).toBe('Wpisz tytuł.')
  })
})
