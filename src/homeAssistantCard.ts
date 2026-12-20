import '@/assets/conductor.css'
import { registerFonts } from '@/assets/fonts/registerFonts'
import { createApp, type App } from 'vue'
import type { Connection } from 'home-assistant-js-websocket'
import HomeView from '@/views/HomeView.vue'
import StyleGuideView from '@/views/StyleGuideView.vue'
import { haContext } from '@/services/haContext'

class ConductorCard extends HTMLElement {
  private connection?: Connection
  private app?: App
  private showStyleGuide = false
  private readonly mountPoint = document.createElement('div')

  constructor() {
    super()
    const root = this.attachShadow({ mode: 'open' })
    const stylesheet = document.createElement('link')
    stylesheet.rel = 'stylesheet'
    const url = new URL(/* @vite-ignore */ './conductor-card.css', import.meta.url)
    url.search = new URL(import.meta.url).search
    stylesheet.href = url.href
    root.append(stylesheet, this.mountPoint)
  }

  set hass(value: { connection: Connection }) {
    if (this.connection === value.connection) return
    this.app?.unmount()
    this.app = undefined
    this.connection = value.connection
    this.mountApp()
  }

  setConfig(config: { view?: string }) {
    const showStyleGuide = config.view === 'style'
    if (showStyleGuide === this.showStyleGuide) return

    this.showStyleGuide = showStyleGuide
    this.app?.unmount()
    this.app = undefined
    this.mountApp()
  }

  connectedCallback() {
    this.mountApp()
  }

  disconnectedCallback() {
    this.app?.unmount()
    this.app = undefined
  }

  private mountApp() {
    const connection = this.connection
    if (!this.isConnected || !connection || this.app) return

    this.app = createApp(this.showStyleGuide ? StyleGuideView : HomeView, { embedded: true })
    this.app.provide(haContext, {
      connect: () => Promise.resolve(connection),
      baseUrl: window.location.origin,
    })
    this.app.mount(this.mountPoint)
  }
}

if (!customElements.get('conductor-card')) {
  registerFonts()
  customElements.define('conductor-card', ConductorCard)
}
