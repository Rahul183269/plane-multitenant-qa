
import { Page, Locator } from '@playwright/test';

export class WorkItemsPage {
  readonly page: Page;
  readonly addWorkItemTrigger: Locator;
  readonly existingWorkItem: Locator;
  readonly workItemTitle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.addWorkItemTrigger = page.getByText(
      'Add work item',
      { exact: true }
    );

    this.existingWorkItem = page.getByText(
      'MTQA-1',
      { exact: true }
    );

    this.workItemTitle = page.getByText(
      'Set up project environment and test strategy',
      { exact: true }
    );
  }

  async open() {
    await this.page.goto(
      '/qa-automation-lab/projects/dd6c761b-8a7b-4100-a7c5-d90939320dc4/issues/'
    );
  }

  async openCreateWorkItem() {
    await this.addWorkItemTrigger.click();
  }

  async verifyExistingWorkItem() {
    await this.existingWorkItem.waitFor({
      state: 'visible',
    });
  }
}
