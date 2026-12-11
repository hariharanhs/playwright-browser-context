import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export interface AppConfig {
  baseUrl: string;
  headless: boolean;
  slowMo: number;
  actionTimeout: number;
  retries: number;
  sampleNote: string;
}

export const appConfig: AppConfig = {
  baseUrl: process.env.BASE_URL ?? 'http://127.0.0.1:4173/browser-context-page.html',
  headless: (process.env.HEADLESS ?? 'true').toLowerCase() === 'true',
  slowMo: Number(process.env.SLOW_MO ?? '0'),
  actionTimeout: Number(process.env.ACTION_TIMEOUT ?? '10000'),
  retries: Number(process.env.RETRIES ?? '1'),
  sampleNote: process.env.SAMPLE_NOTE ?? 'Playwright context note',
};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: appConfig.retries,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: appConfig.baseUrl,
    headless: appConfig.headless,
    actionTimeout: appConfig.actionTimeout,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          slowMo: appConfig.slowMo,
        },
      },
    },
  ],
});