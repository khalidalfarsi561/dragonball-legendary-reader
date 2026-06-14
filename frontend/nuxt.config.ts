export default defineNuxtConfig({
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
    '@nuxtjs/google-fonts'
  ],

  runtimeConfig: {
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://localhost:8090',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    },
  },
  googleFonts: {
    families: {
      'Cairo': [400, 700, 900],
      'IBM+Plex+Arabic': [300, 400, 700],
      'Tajawal': [400, 500, 700, 900]
    },
    display: 'swap',
    download: true
  },
  tailwindcss: {
    cssPath: '~/assets/css/tailwind.css',
    configPath: 'tailwind.config.js'
  },
  pwa: {
    strategies: 'injectManifest',
    srcDir: 'public',
    filename: 'sw.ts',
    manifest: {
      name: 'منصة دراغون بول الأسطورية',
      short_name: 'DB Reader',
      theme_color: '#0A0A0C',
      background_color: '#0A0A0C',
      display: 'standalone',
      lang: 'ar',
      dir: 'rtl'
    },
    devOptions: {
      enabled: true,
      type: 'module'
    }
  },
  typescript: {
    strict: true,
    typeCheck: false
  },
  ssr: false,
  app: {
    head: {
      htmlAttrs: {
        dir: 'rtl',
        lang: 'ar'
      },
      title: 'منصة دراغون بول الأسطورية - Dragon Ball Legendary Reader',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'المنصة الأسطورية لقراءة سلسلة دراغون بول بجودة عالية وأمان فائق' },
        { name: 'theme-color', content: '#0A0A0C' }
      ]
    }
  },
  css: [
    '~/assets/css/tailwind.css'
  ]
})
