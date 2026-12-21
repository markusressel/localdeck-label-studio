import { configDefaults, defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true,
    // .claude holds the worktrees of coding agents: other checkouts of this project
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
})
