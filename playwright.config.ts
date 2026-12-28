import { defineConfig, devices } from '@playwright/test'

// axe accessibility smoke tests — run in CI (GitHub runners have browsers)
// against a production preview build served at the Pages base path.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:4173/portfolio/',
  },
  projects: [
    { name: 'mobile-webkit', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/portfolio/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
