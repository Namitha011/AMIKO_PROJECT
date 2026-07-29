// @ts-check
// @ts-check
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });
 
/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });
 
/**
 * @see Configuration | Playwright
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests sequentially — avoids Cloudflare rate-limiting on boards.wekan.team */
  fullyParallel: false,
  workers: 1,
  /* No retries locally; set to 1 on CI if needed */
  retries: 0,
  forbidOnly: !!process.env.CI,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    ['@muuktest/amikoo-reporter']
  ],
  /* Shared settings for all the projects below. */
  use: {
    video: 'on',
    /* Collect trace when retrying the failed test. */
    trace: 'on-first-retry',
  },

  /* Chrome only */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
 
  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});