import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { ApiRoutes, Routes } from '@constants/routes';
import { inputByLabel } from '@components/FormControls';
import { DataTable } from '@components/DataTable';

/** Admin > User Management > Users. */
export class SystemUsersPage extends BasePage {
  protected readonly path = Routes.adminSystemUsers;
  readonly heading: Locator;
  readonly filterForm: Locator;
  readonly usernameFilter: Locator;
  readonly searchButton: Locator;
  readonly table: DataTable;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'System Users' });
    this.filterForm = page.locator('.oxd-table-filter form');
    this.usernameFilter = inputByLabel(this.filterForm, 'Username');
    this.searchButton = this.filterForm.getByRole('button', { name: 'Search' });
    this.table = new DataTable(page);
  }

  async searchByUsername(username: string): Promise<void> {
    await this.usernameFilter.fill(username);
    await this.searchButton.click();
  }

  async open(): Promise<void> {
    const initialResults = this.page.waitForResponse((response) => {
      const url = new URL(response.url());
      return (
        url.pathname.endsWith(ApiRoutes.users) &&
        response.request().method() === 'GET' &&
        !url.searchParams.has('username')
      );
    });
    await super.open();
    const response = await initialResults;
    if (!response.ok()) {
      throw new Error(`System users list failed to load: HTTP ${response.status()}`);
    }
    await expect(this.table.recordCount).toContainText(/\(\d+\) Records Found/);
  }

  /** Returns column -> value for the single row matching the username. */
  async userRow(username: string): Promise<Record<string, string>> {
    const row = this.table.rowContaining(username);
    await expect(row).toHaveCount(1);
    return this.table.rowData(row);
  }
}
