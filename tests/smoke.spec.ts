
import { test, expect } from '@playwright/test';

test('Edge browser launch smoke test', async ({ page }) => {
  await page.goto('about:blank');

  await expect(page).toHaveURL('about:blank');

  console.log('Microsoft Edge launched successfully!');
});
