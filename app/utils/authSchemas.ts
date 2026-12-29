import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, 'Wpisz e-mail.')
  .max(100, 'E-mail może mieć najwyżej 100 znaków.')
  .regex(z.regexes.email, 'Wpisz e-mail w formacie ty@example.com.')

// The backend trims the password on registration but not on login, so both forms have to.
const password = z.string().trim().min(1, 'Wpisz hasło.')

export const loginSchema = z.compile(z.object({ email, password }))

/** Mirrors the backend rules. Zod cannot compile it, because the strength of the password is checked asynchronously. */
export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Wpisz nazwę użytkownika.')
    .regex(/^\S*$/, {
      error: ({ input }) => `Nazwa nie może mieć spacji. Spróbuj: ${String(input).trim().replace(/\s+/g, '_')}`
    })
    .regex(/^[a-zA-Z0-9_-]*$/, 'Użyj tylko liter bez polskich znaków, cyfr, _ i -.')
    .regex(/^_{0,2}[a-zA-Z]/, 'Zacznij od litery. Przed nią mogą być najwyżej dwa znaki _.')
    .min(3, 'Nazwa musi mieć co najmniej 3 znaki.')
    .refine(name => !/[_-]{3}/.test(name), 'Użyj najwyżej dwóch znaków _ lub - obok siebie.')
    .refine(name => !name.endsWith('-'), 'Nazwa nie może kończyć się znakiem -.')
    .refine(
      name => name.replace(/[^_-]/g, '').length * 2 <= name.length,
      'Znaki _ i - mogą zająć najwyżej połowę nazwy.'
    )
    .max(30, 'Nazwa może mieć najwyżej 30 znaków.'),
  email,
  password: password
    .min(14, 'Hasło musi mieć co najmniej 14 znaków.')
    .max(64, 'Hasło może mieć najwyżej 64 znaki.')
    .regex(/[a-z]/, 'Dodaj małą literę.')
    .regex(/[A-Z]/, 'Dodaj wielką literę.')
    .regex(/\d/, 'Dodaj cyfrę.')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Dodaj znak specjalny, np. ! lub ?')
    .refine(
      async value => value.length < 14 || (await getPasswordScore(value)) >= 3,
      'To hasło łatwo odgadnąć. Dodaj kolejne słowa.'
    )
})

export const usernameSchema = z.compile(registerSchema.pick({ username: true }))
export const emailSchema = z.compile(registerSchema.pick({ email: true }))

export const moderatorSchema = z.compile(z.object({ moderator: z.string().trim().min(1, 'Wpisz nazwę użytkownika.') }))

export const blockUserSchema = z.compile(
  z.object({ blockedUser: z.string().trim().min(1, 'Wpisz nazwę użytkownika.') })
)

export type LoginBody = z.output<typeof loginSchema>
export type RegisterBody = z.output<typeof registerSchema>
