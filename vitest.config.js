import { configDefaults, defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['vitest.setup.js'],
    // .claude holds the worktrees of coding agents: other checkouts of this project
    // and e2e the browser tests of Playwright
    exclude: [...configDefaults.exclude, '.claude/**', 'e2e/**'],
  },
})
