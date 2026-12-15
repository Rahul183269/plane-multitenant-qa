import { test, expect } from '@playwright/test';

test('Authenticate and save Plane session', async ({ page }) => {
  await page.goto('/');

  console.log('Sign in to Plane, then click Resume in the Playwright Inspector.');

  // Needs a headed browser, otherwise pause() returns immediately.
  await page.pause();

  // Plane redirects after a splash screen, so allow extra time.
  await expect(page).toHaveURL(/\/qa-automation-lab\//, { timeout: 30_000 });

  const state = await page.context().storageState({
    path: 'auth/plane-auth.json',
  });

  console.log('Cookies saved:', state.cookies.length);
  console.log('Origins saved:', state.origins.length);
  console.log('Plane authentication state saved.');
});