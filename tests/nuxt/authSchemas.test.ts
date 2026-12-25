import { describe, expect, it } from 'vitest'

const getError = async (username: string) =>
  (await usernameSchema.safeParseAsync({ username })).error?.issues[0]!.message

describe('usernameSchema', () => {
  it.each(['Ada_Lovelace-1815', '_ada', '__Nick__', 'a_b', 'x--y', 'jan123'])('accepts %j', async name => {
    expect(await getError(name)).toBeUndefined()
  })

  it.each([
    ['', 'Wpisz nazwę'],
    ['ada lovelace', 'Spróbuj: ada_lovelace'],
    ['ada/lovelace', 'Użyj tylko liter'],
    ['żaneta', 'Użyj tylko liter'],
    ['1ada', 'Zacznij od litery'],
    ['-ada', 'Zacznij od litery'],
    ['___ada', 'Zacznij od litery'],
    ['---', 'Zacznij od litery'],
    ['___', 'Zacznij od litery'],
    ['ad', 'co najmniej 3 znaki'],
    ['a'.repeat(31), 'najwyżej 30 znaków'],
    ['ada---lovelace', 'obok siebie'],
    ['ada-', 'nie może kończyć się'],
    ['a__', 'najwyżej połowę'],
    ['__a__', 'najwyżej połowę']
  ])('refuses %j and says why', async (name, reason) => {
    expect(await getError(name)).toContain(reason)
  })
})
