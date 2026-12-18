import type { Locator, Page } from '@playwright/test';

/** Wrapper for the `oxd-table` list views (PIM employee list, Admin users, ...). */
export class DataTable {
  readonly root: Locator;
  readonly rows: Locator;
  readonly recordCount: Locator;

  constructor(page: Page) {
    this.root = page.locator('.oxd-table');
    this.rows = this.root.locator('.oxd-table-body .oxd-table-card');
    this.recordCount = page.locator('.orangehrm-horizontal-padding .oxd-text--span');
  }

  rowContaining = (text: string) => this.rows.filter({ hasText: text });

  /** Returns header -> cell text for one row. */
  async rowData(row: Locator): Promise<Record<string, string>> {
    const headers = (await this.root.locator('.oxd-table-header .oxd-table-th').allInnerTexts()).map((h) => h.trim());
    const cells = (await row.locator('.oxd-table-cell').allInnerTexts()).map((c) => c.trim());
    return Object.fromEntries(headers.map((h, i) => [h, cells[i] ?? '']));
  }
}
