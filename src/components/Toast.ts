import { expect, type Page } from '@playwright/test';

export class Toast {
  constructor(private readonly page: Page) {}

  async expectMessage(message: string): Promise<void> {
    const toast = this.page.locator('.oxd-toast').filter({ hasText: message }).first();
    await expect(toast).toBeVisible();
  }
}
