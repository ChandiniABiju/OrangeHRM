import { expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { Routes } from '@constants/routes';

export class DashboardPage extends BasePage {
  protected readonly path = Routes.dashboard;

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(Routes.dashboard));
    await expect(this.topBar.breadcrumb).toHaveText('Dashboard');
  }
}
