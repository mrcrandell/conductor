import '@/assets/conductor.css'
import { registerFonts } from '@/assets/fonts/registerFonts'
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { haContext } from './services/haContext'
import { HA_URL, useHAConnection } from './services/haService'

registerFonts()

const app = createApp(App)

app.provide(haContext, { connect: useHAConnection, baseUrl: HA_URL })
app.use(createPinia())
app.use(router)

app.mount('#app')
