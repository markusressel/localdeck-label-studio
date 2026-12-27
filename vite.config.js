import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { appVersion } from './scripts/app-version.js'

// Vite passes variables that start with VITE_ on to the app, as import.meta.env
process.env.VITE_APP_VERSION ??= appVersion()

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5184,
  },
  base: './', // for github pages
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
