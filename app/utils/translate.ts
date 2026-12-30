/** For the functions outside components, which have `$t` and `useI18n`. */
export function translate(key: string, named: Record<string, unknown> = {}) {
  return useNuxtApp().$i18n.t(key, named)
}

/** The number with a noun in the right form, such as `2 nagrania`. */
export function translateCount(key: string, count: number) {
  return useNuxtApp().$i18n.t(key, { n: formatNumber(count) }, count)
}

/** For dates and numbers, such as `pl-PL`. */
export function getLanguage() {
  return useNuxtApp().$i18n.localeProperties.value.language!
}

/** The error of a rule in a schema. The schemas are made once, so the language is only known when a rule fails. */
export function translated(key: string, named?: Record<string, unknown>) {
  return { error: () => translate(`validation.${key}`, named) }
}
