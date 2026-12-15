import { test, expect } from '../fixtures/auth.fixture';
import { ProjectPage } from '../pages/ProjectPage';

test('Plane project loads using authenticated fixture', async ({ page, authenticatedPage }) => {
  const projectPage = new ProjectPage(page);

  await projectPage.open();
  await projectPage.verifyProjectLoaded();

  await expect(projectPage.projectTitle).toBeVisible();
  await expect(projectPage.workItemsTab).toBeVisible();

  console.log('Authenticated project page loaded successfully.');
});