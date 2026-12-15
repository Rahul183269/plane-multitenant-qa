import { test, expect } from '@playwright/test';
import { WorkItemsPage } from '../pages/WorkItemsPage';

test('Verify existing work item in Plane', async ({ page }) => {
  const workItemsPage = new WorkItemsPage(page);

  await workItemsPage.open();

  await workItemsPage.verifyExistingWorkItem();

  await expect(
    page.getByText(
      'Set up project environment and test strategy',
      { exact: false }
    )
  ).toBeVisible();

  console.log('MTQA-1 and its title verified successfully.');
});