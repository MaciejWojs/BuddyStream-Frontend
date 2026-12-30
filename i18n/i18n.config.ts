const polish = new Intl.PluralRules('pl')

export default defineI18nConfig(() => ({
  legacy: false,
  // Also for a text that another language does not have.
  fallbackLocale: 'en',
  // One, few and many, as in `1 nagranie | 2 nagrania | 5 nagrań`.
  pluralRules: { pl: count => Math.max(0, ['one', 'few', 'many'].indexOf(polish.select(count))) }
}))
