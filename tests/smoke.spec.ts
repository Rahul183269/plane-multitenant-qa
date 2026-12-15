import { test, expect } from '@playwright/test';
import { ProjectPage } from '../pages/ProjectPage';

test('Plane project loads using Page Object Model', async ({ page }) => {
  const projectPage = new ProjectPage(page);

  await projectPage.open();
  await projectPage.verifyProjectLoaded();

  await expect(projectPage.projectTitle).toBeVisible();
  await expect(projectPage.workItemsTab).toBeVisible();

  console.log('Project page loaded successfully.');
});