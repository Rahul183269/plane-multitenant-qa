import { test, expect } from '@playwright/test';

test('Local browser interaction test', async ({ page }) => {
  await page.setContent(`
    <h1>Quality Assurance Project</h1>
    <button id="login">Login</button>
  `);

  await expect(
    page.getByRole('heading', { name: 'Quality Assurance Project' })
  ).toBeVisible();

  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.locator('#login')).toBeVisible();
});