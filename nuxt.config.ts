// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@pinia/nuxt', 'nuxt-echarts', '@vueuse/nuxt/module'],
  compatibilityDate: '2025-07-15',
  nitro: {
    minify: true,

  },
  devtools: { enabled: true }
})
