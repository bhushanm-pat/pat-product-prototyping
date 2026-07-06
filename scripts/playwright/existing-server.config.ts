import { defineConfig, devices } from '@playwright/test'

const E2E_HOST = process.env.E2E_HOST ?? '127.0.0.1'
const E2E_PORT = process.env.E2E_PORT ?? '3001'

export default defineConfig({
  testDir: '../../e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,
  reporter: 'list',
  outputDir: '../../test-results/existing-server',
  use: {
    baseURL: `http://${E2E_HOST}:${E2E_PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    ...devices['Desktop Chrome'],
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
