import { defineConfig } from 'playwright/test'

export default defineConfig({
  testDir: './playwright',
  fullyParallel: true,
  forbidOnly: true,
  workers: process.env.CI ? 1 : 4,
  reporter: [['list'], ['dot']],
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:5174',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
})