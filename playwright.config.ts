import { defineConfig, devices, type Project } from '@playwright/test';
import { env, ADMIN_STORAGE_STATE } from './config/env';

const browserDevices: Record<string, Project['use']> = {
  chromium: { ...devices['Desktop Chrome'], channel: 'chrome' },
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
};

const browserProjects: Project[] = env.browsers.map((name) => {
  const device = browserDevices[name];
  if (!device) throw new Error(`Unsupported browser "${name}" in BROWSERS`);
  return {
    name,
    use: { ...device, storageState: ADMIN_STORAGE_STATE },
    dependencies: ['setup'],
  };
});

export default defineConfig({
  testDir: './tests',
  outputDir: './reports/test-results',
  timeout: env.timeouts.test,
  expect: { timeout: env.timeouts.expect },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: env.retries,
  workers: env.workers,
  reporter: [
    ['list'],
    ['html', { outputFolder: './reports/html', open: 'never' }],
    ['junit', { outputFile: './reports/junit/results.xml' }],
    ['json', { outputFile: './reports/json/results.json' }],
  ],
  metadata: { environment: env.name, baseURL: env.baseURL },
  use: {
    baseURL: env.baseURL,
    headless: env.headless,
    viewport: { width: 1440, height: 900 },
    actionTimeout: env.timeouts.action,
    navigationTimeout: env.timeouts.navigation,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
    ...browserProjects,
  ],
});
