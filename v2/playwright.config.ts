import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';
const pagesBaseURL = 'http://127.0.0.1:4174/jiuziqiai/v2/';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit-iphone-viewport', use: { ...devices['iPhone 13'] } },
    { name: 'webkit-ipad-viewport', use: { ...devices['iPad Pro 11'] } },
    {
      name: 'github-pages-subpath',
      testMatch: /pages-base\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: pagesBaseURL },
    },
  ],
  webServer: [
    {
      command: isCI
        ? 'npm run preview:e2e -- --host 127.0.0.1 --port 4173 --strictPort'
        : 'VITE_ENABLE_E2E=true npm run dev -- --host 127.0.0.1 --port 4173',
      url: baseURL,
      reuseExistingServer: !isCI,
      timeout: 30_000,
    },
    {
      command: isCI
        ? 'npm run preview:pages'
        : 'npm run build:pages && npm run preview:pages',
      url: pagesBaseURL,
      reuseExistingServer: !isCI,
      timeout: 60_000,
    },
  ],
});
