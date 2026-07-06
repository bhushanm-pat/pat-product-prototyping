import { defineConfig, devices } from '@playwright/test'

/** Dedicated port for e2e tests — avoids collisions with manually started dev servers */
const E2E_PORT = process.env.E2E_PORT ?? '3333'
const E2E_HOST = '127.0.0.1'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  reporter: 'list',
  use: {
    baseURL: `http://${E2E_HOST}:${E2E_PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `pnpm exec vite --host ${E2E_HOST} --port ${E2E_PORT} --strictPort`,
    url: `http://${E2E_HOST}:${E2E_PORT}`,
    reuseExistingServer: false,
  },
})
