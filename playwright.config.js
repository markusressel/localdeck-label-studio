import { defineConfig, devices } from '@playwright/test'

const PORT = 4185

// The browser tests: they run against the production build, in e2e/. The unit tests are Vitest's (vitest.config.js)
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a test that fails now and then is to be fixed, not hidden
  retries: 0,
  reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1600, height: 1000 } },
    },
    {
      name: 'firefox',
      grepInvert: /@pdf/,
      use: { ...devices['Desktop Firefox'], viewport: { width: 1600, height: 1000 } },
    },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    port: PORT,
    // Always the current code, never a server that was left running
    reuseExistingServer: false,
  },
})
