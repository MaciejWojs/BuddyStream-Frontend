// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/fonts', '@nuxt/icon', '@nuxtjs/i18n', '@pinia/nuxt', 'nuxt-echarts', '@vueuse/nuxt'],
  compatibilityDate: '2025-07-15',
  nitro: { minify: true, compressPublicAssets: true },
  devtools: { enabled: true },
  // `bun lint` cannot see what a template uses, so the type check looks for unused variables.
  typescript: {
    tsConfig: {
      compilerOptions: { noUnusedLocals: true, noUnusedParameters: true },
      vueCompilerOptions: { checkUnknownComponents: true }
    },
    nodeTsConfig: { include: ['../playwright.config.ts', '../tests/e2e/**/*.ts'] }
  },
  // A component is called by the name of its file, whatever folder it is in.
  components: [{ path: '~/components', pathPrefix: false }],
  // The component gallery is only for development.
  $production: { ignore: ['app/pages/components.vue'] },
  devServer: { port: 3001 },
  runtimeConfig: {
    // The backend as the server reaches it during SSR, when that differs from the public address.
    // Override with NUXT_API_BASE.
    apiBase: '',
    public: {
      // Override with NUXT_PUBLIC_API_BASE.
      apiBase: 'http://localhost:3000/api/v1',
      // Public address of the bucket with avatars and thumbnails. Override with NUXT_PUBLIC_ASSETS_BASE.
      assetsBase: 'http://localhost:4566/platforma-local'
    }
  },
  // Pages depend on who is signed in, so browsers must not reuse an old one.
  routeRules: { '/**': { headers: { 'cache-control': 'private, no-store' } } },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      // Under the notch too, and above the keyboard of Android. Safari keeps the field in view by itself.
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content',
      meta: [{ name: 'color-scheme', content: 'light dark' }],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
      ]
    }
  },
  // The same addresses in every language. The cookie keeps the choice, and before it the browser says what it prefers.
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'en',
    locales: [
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
      { code: 'pl', language: 'pl-PL', name: 'Polski', file: 'pl.json' }
    ],
    detectBrowserLanguage: { cookieKey: 'language', fallbackLocale: 'en' }
  },
  // Icons are part of the bundle, so they never wait for a request.
  icon: { mode: 'svg', provider: 'none', clientBundle: { scan: true } },
  echarts: { renderer: 'svg', charts: ['BarChart', 'LineChart'], components: ['GridComponent', 'TooltipComponent'] },
  fonts: {
    defaults: { subsets: ['latin', 'latin-ext'] },
    families: [
      { name: 'Rubik', provider: 'google', weights: [600, 700], styles: ['normal'] },
      { name: 'Figtree', provider: 'google', weights: [400, 600], styles: ['normal'] }
    ]
  }
})
