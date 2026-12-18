import type { Locator, Page } from '@playwright/test';

export class SideMenu {
  readonly items: Locator;

  constructor(page: Page) {
    this.items = page.locator('.oxd-main-menu-item');
  }

  async names(): Promise<string[]> {
    await this.items.first().waitFor();
    return (await this.items.allInnerTexts()).map((t) => t.trim());
  }

  item = (name: string) => this.items.filter({ hasText: new RegExp(`^${name}$`) });

  navigateTo = (name: string) => this.item(name).click();
}
