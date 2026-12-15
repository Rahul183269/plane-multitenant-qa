import { test as base } from '@playwright/test';

type AuthFixtures = {
  authenticatedPage: void;
};

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    await page.goto(
      '/qa-automation-lab/projects/dd6c761b-8a7b-4100-a7c5-d90939320dc4/overview/'
    );

    await page.getByRole('heading', {
      name: 'Multi-Tenant QA Testing'
    }).waitFor({ state: 'visible' });

    await use();
  },
});

export { expect } from '@playwright/test';