'use strict';
// Real-browser tests. Run all with: npm run test:browser. Run only Chrome's engine with: npm run test:chromium
const { defineConfig, devices } = require('@playwright/test');

// Tests marked @chromium need offline and service worker controls that Playwright only has for Chromium.
const everywhere = { grepInvert: /@chromium/ };

module.exports = defineConfig({
  testDir: 'tests/browser',
  testMatch: '*.spec.js',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0, // a test that only passes sometimes is a problem to fix, not to hide
  timeout: 45_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }], ['github']] : [['list']],
  use: { trace: 'retain-on-failure', locale: 'en-US', timezoneId: 'America/New_York' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, ...everywhere },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, ...everywhere },
    { name: 'iphone-size', use: { ...devices['iPhone 14'] }, ...everywhere }
  ]
});
