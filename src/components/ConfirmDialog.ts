import type { Locator, Page } from '@playwright/test';

export class ConfirmDialog {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.locator('.orangehrm-dialog-popup');
  }

  confirm = () => this.root.getByRole('button', { name: 'Yes, Delete' }).click();
  cancel = () => this.root.getByRole('button', { name: 'No, Cancel' }).click();
}
