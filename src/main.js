import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import { useAppSettingsStore } from './stores/appSettings'
import router from './router'
import mitt from 'mitt'
import './assets/styles/main.scss'
import './utils/strings.js'
import Root from './Root.vue'

// Start MSW in development mode before the app boots
async function prepareMocks() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./mocks/browser.js')
    return worker.start({ onUnhandledRequest: 'bypass' })
  }
}

async function initApp() {
  // Mock config/language — hardcoded so no real backend needed on boot
  const config = {
    'app.lang': 'en',
    'app.site_name': 'Inbox',
    'app.favicon_url': '',
  }

  const emitter = mitt()
  const lang = config['app.lang']

  // Dynamically import the language file
  const langMessages = (await import(`../i18n/${lang}.json`)).default

  const i18nConfig = {
    legacy: false,
    locale: lang,
    fallbackLocale: 'en',
    messages: { [lang]: langMessages },
  }

  const i18n = createI18n(i18nConfig)
  const app = createApp(Root)
  const pinia = createPinia()
  app.use(pinia)

  const settingsStore = useAppSettingsStore()
  settingsStore.setPublicConfig(config)

  app.config.globalProperties.emitter = emitter
  app.use(router)
  app.use(i18n)
  app.mount('#app')
}

prepareMocks().then(initApp).catch((err) => {
  console.error('Error initializing app:', err)
})
