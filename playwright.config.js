const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? 'github' : 'list',
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    serviceWorkers: 'block'
  },
  projects: [
    {
      name: 'chromium',
      testMatch: /workspace\\.spec\\.cjs/,
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'webkit-iphone',
      testMatch: /workspace\\.spec\\.cjs/,
      use: { ...devices['iPhone 13'], browserName: 'webkit' }
    },
    {
      name: 'webkit-ipad',
      testMatch: /workspace\\.spec\\.cjs/,
      use: { ...devices['iPad Pro 11'], browserName: 'webkit' }
    },
    {
      name: 'pwa-offline',
      testMatch: /pwa\\.spec\\.cjs/,
      use: { ...devices['Desktop Chrome'], serviceWorkers: 'allow' }
    }
  ],
  webServer: {
    command: 'node tests/server.cjs',
    url: 'http://127.0.0.1:4173/health',
    reuseExistingServer: !process.env.CI,
    timeout: 15000
  }
});
