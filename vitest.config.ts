import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    include: ['tests/nuxt/**/*.test.ts'],
    // The tests look for the Polish texts.
    environmentOptions: { nuxt: { overrides: { i18n: { defaultLocale: 'pl', detectBrowserLanguage: false } } } }
  }
})
