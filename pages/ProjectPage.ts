import { Page, Locator } from '@playwright/test';

export class ProjectPage {
  readonly page: Page;
  readonly projectTitle: Locator;
  readonly workItemsTab: Locator;
  readonly overviewTab: Locator;

  constructor(page: Page) {
    this.page = page;

    this.projectTitle = page.getByRole('heading', {
      name: 'Multi-Tenant QA Testing'
    });

   this.workItemsTab = page
  .getByRole('toolbar', { name: 'Projects' })
  .getByRole('link', { name: 'Work items' });

    this.overviewTab = page.getByRole('link', {
      name: 'Overview'
    });
  }

  async open() {
    await this.page.goto(
      '/qa-automation-lab/projects/dd6c761b-8a7b-4100-a7c5-d90939320dc4/overview/'
    );
  }

  async verifyProjectLoaded() {
    await this.projectTitle.waitFor({ state: 'visible' });
  }

  async openWorkItems() {
    await this.workItemsTab.click();
  }
}