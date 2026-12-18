// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/fonts', '@pinia/nuxt', 'nuxt-echarts', '@vueuse/nuxt'],
  compatibilityDate: '2025-07-15',
  nitro: { minify: true },
  devtools: { enabled: true },
  devServer: { port: 3001 },
  runtimeConfig: {
    public: {
      // Override with NUXT_PUBLIC_API_BASE.
      apiBase: 'http://localhost:3000/api/v1'
    }
  },
  // Pages depend on who is signed in, so browsers must not reuse an old one.
  routeRules: { '/**': { headers: { 'cache-control': 'private, no-store' } } },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'pl' },
      meta: [{ name: 'color-scheme', content: 'light dark' }]
    }
  },
  fonts: {
    defaults: { subsets: ['latin', 'latin-ext'] },
    families: [
      { name: 'Rubik', provider: 'google', weights: [600, 700], styles: ['normal'] },
      { name: 'Figtree', provider: 'google', weights: [400, 600], styles: ['normal'] }
    ]
  }
})
