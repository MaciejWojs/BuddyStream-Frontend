import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, 'Wpisz e-mail.')
  .max(100, 'E-mail może mieć najwyżej 100 znaków.')
  .regex(z.regexes.email, 'Wpisz e-mail w formacie ty@example.com.')

// The backend trims the password on registration but not on login, so both forms have to.
const password = z.string().trim().min(1, 'Wpisz hasło.')

export const loginSchema = z.object({ email, password })

/** Mirrors the backend rules. */
export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Wpisz nazwę użytkownika.')
    .regex(/^\S*$/, {
      error: ({ input }) => `Nazwa nie może mieć spacji. Spróbuj: ${String(input).trim().replace(/\s+/g, '_')}`
    })
    .min(3, 'Nazwa musi mieć co najmniej 3 znaki.')
    .max(100, 'Nazwa może mieć najwyżej 100 znaków.'),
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

export const usernameSchema = registerSchema.pick({ username: true })
export const emailSchema = registerSchema.pick({ email: true })

export const moderatorSchema = z.object({ moderator: z.string().trim().min(1, 'Wpisz nazwę użytkownika.') })

export type LoginBody = z.output<typeof loginSchema>
export type RegisterBody = z.output<typeof registerSchema>
