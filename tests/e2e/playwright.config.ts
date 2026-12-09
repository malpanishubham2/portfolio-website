import { defineConfig } from '@playwright/test';

// Default: test this checkout, served locally with vercel.json's headers.
// Set BASE_URL=https://shubhammalpani.com to test the live site instead.
const live = process.env.BASE_URL;

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: live || 'http://127.0.0.1:4173', channel: 'chrome' },
  webServer: live ? undefined : { command: 'node serve.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true } },
  ],
});
