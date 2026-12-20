/** zxcvbn score from 0 to 4. The backend requires at least 3. */
export async function getPasswordScore(password: string) {
  // The dictionary is large, so it loads only when needed.
  const { default: zxcvbn } = await import('zxcvbn')
  return zxcvbn(password).score
}
