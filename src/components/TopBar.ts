import type { Locator, Page } from '@playwright/test';

export class TopBar {
  readonly breadcrumb: Locator;
  readonly userDropdown: Locator;
  readonly userName: Locator;

  constructor(private readonly page: Page) {
    this.breadcrumb = page.locator('.oxd-topbar-header-breadcrumb');
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.userName = page.locator('.oxd-userdropdown-name');
  }

  async logout(): Promise<void> {
    await this.userDropdown.click();
    await this.page.getByRole('menuitem', { name: 'Logout' }).click();
  }
}
