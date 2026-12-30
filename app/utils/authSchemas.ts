import { z } from 'zod'

const email = z
  .string()
  .trim()
  .min(1, translated('emailRequired'))
  .max(100, translated('emailLong'))
  .regex(z.regexes.email, translated('emailFormat'))

// The backend trims the password on registration but not on login, so both forms have to.
const password = z.string().trim().min(1, translated('passwordRequired'))

export const loginSchema = z.compile(z.object({ email, password }))

/** Mirrors the backend rules. Zod cannot compile it, because the strength of the password is checked asynchronously. */
export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, translated('usernameRequired'))
    .regex(/^\S*$/, {
      error: ({ input }) =>
        translate('validation.usernameSpace', { suggestion: String(input).trim().replace(/\s+/g, '_') })
    })
    .regex(/^[a-zA-Z0-9_-]*$/, translated('usernameCharacters'))
    .regex(/^_{0,2}[a-zA-Z]/, translated('usernameStart'))
    .min(3, translated('usernameShort'))
    .refine(name => !/[_-]{3}/.test(name), translated('usernameRow'))
    .refine(name => !name.endsWith('-'), translated('usernameEnd'))
    .refine(name => name.replace(/[^_-]/g, '').length * 2 <= name.length, translated('usernameHalf'))
    .max(30, translated('usernameLong')),
  email,
  password: password
    .min(14, translated('passwordShort'))
    .max(64, translated('passwordLong'))
    .regex(/[a-z]/, translated('passwordLower'))
    .regex(/[A-Z]/, translated('passwordUpper'))
    .regex(/\d/, translated('passwordDigit'))
    .regex(/[!@#$%^&*(),.?":{}|<>]/, translated('passwordSpecial'))
    .refine(async value => value.length < 14 || (await getPasswordScore(value)) >= 3, translated('passwordWeak'))
})

export const usernameSchema = z.compile(registerSchema.pick({ username: true }))
export const emailSchema = z.compile(registerSchema.pick({ email: true }))

export const moderatorSchema = z.compile(
  z.object({
    moderator: z.string().trim().min(1, translated('usernameRequired'))
  })
)

export const blockUserSchema = z.compile(
  z.object({
    blockedUser: z.string().trim().min(1, translated('usernameRequired'))
  })
)

export type LoginBody = z.output<typeof loginSchema>
export type RegisterBody = z.output<typeof registerSchema>
