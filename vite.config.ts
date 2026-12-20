import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: mode === 'home-assistant' ? [vue()] : [vue(), vueDevTools()],
  // Vite library builds otherwise preserve this Node global in Vue's runtime.
  define: mode === 'home-assistant' ? { 'process.env.NODE_ENV': JSON.stringify('production') } : {},
  build:
    mode === 'home-assistant'
      ? {
          outDir: 'dist-home-assistant',
          lib: {
            entry: 'src/homeAssistantCard.ts',
            formats: ['es'],
            fileName: 'conductor-card',
            cssFileName: 'conductor-card',
          },
        }
      : undefined,
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @use "@/assets/scss/_variables.scss" as *;
          @use "@/assets/scss/_functions.scss" as *;
          @use "@/assets/scss/_mixins.scss" as *;
        `,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}))
