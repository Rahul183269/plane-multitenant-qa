
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }]
  ],

  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'msedge',
        headless: true
      }
    },

    {
      name: 'msedge',
      testIgnore: [
        /auth\.setup\.spec\.ts/,
        /api-security\.spec\.ts/,
        /work-items-api\.spec\.ts/,
        /tenancy-isolation\.spec\.ts/,
        /rbac-permissions\.spec\.ts/,
        /rbac-negative\.spec\.ts/,
        /project-membership-lookup\.spec\.ts/,
        /member-management-rbac\.spec\.ts/,
        /cross-workspace-security\.spec\.ts/
      ],
      use: {
        ...devices['Desktop Chrome'],
        channel: 'msedge',
        storageState: 'auth/plane-auth.json'
      }
    },

    {
      name: 'api',
      testMatch: [
        /api-security\.spec\.ts/,
        /work-items-api\.spec\.ts/,
        /tenancy-isolation\.spec\.ts/,
        /rbac-permissions\.spec\.ts/,
        /rbac-negative\.spec\.ts/,
        /project-membership-lookup\.spec\.ts/,
        /member-management-rbac\.spec\.ts/,
        /cross-workspace-security\.spec\.ts/,
        /workspace-b-diagnostic\.spec\.ts/
      ],
      use: {
        baseURL: 'https://api.plane.so'
      }
    }
  ]
});
