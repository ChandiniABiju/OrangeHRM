import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { ApiRoutes, Routes } from '@constants/routes';
import { Messages } from '@constants/messages';
import { inputByLabel } from '@components/FormControls';
import { DataTable } from '@components/DataTable';
import { ConfirmDialog } from '@components/ConfirmDialog';

export class EmployeeListPage extends BasePage {
  protected readonly path = Routes.pimEmployeeList;
  readonly filterForm: Locator;
  readonly employeeIdFilter: Locator;
  readonly searchButton: Locator;
  readonly noRecords: Locator;
  readonly table: DataTable;
  readonly confirmDialog: ConfirmDialog;

  constructor(page: Page) {
    super(page);
    this.filterForm = page.locator('.oxd-table-filter form');
    this.employeeIdFilter = inputByLabel(this.filterForm, 'Employee Id');
    this.searchButton = this.filterForm.getByRole('button', { name: 'Search' });
    this.noRecords = page.locator('.orangehrm-horizontal-padding').getByText(Messages.noRecordsFound);
    this.table = new DataTable(page);
    this.confirmDialog = new ConfirmDialog(page);
  }

  async searchById(employeeId: string): Promise<void> {
    await this.employeeIdFilter.fill(employeeId);
    await this.searchButton.click();
  }

  async open(): Promise<void> {
    const initialResults = this.page.waitForResponse((response) => {
      const url = new URL(response.url());
      return (
        url.pathname.endsWith(ApiRoutes.employees) &&
        response.request().method() === 'GET' &&
        !url.searchParams.has('employeeId') &&
        !url.searchParams.has('nameOrId')
      );
    });
    await super.open();
    const response = await initialResults;
    if (!response.ok()) {
      throw new Error(`Employee list failed to load: HTTP ${response.status()}`);
    }
    await expect(this.table.recordCount).toContainText(/\(\d+\) Records Found/);
  }

  rowFor = (employeeId: string) => this.table.rowContaining(employeeId);

  async expectEmployeeListed(employeeId: string, expected: { firstAndMiddleName?: string; lastName?: string } = {}) {
    const row = this.rowFor(employeeId);
    await expect(row).toHaveCount(1);
    const data = await this.table.rowData(row);
    expect(data['Id']).toBe(employeeId);
    if (expected.firstAndMiddleName) expect(data['First (& Middle) Name']).toBe(expected.firstAndMiddleName);
    if (expected.lastName) expect(data['Last Name']).toBe(expected.lastName);
  }

  async expectNoRecords(): Promise<void> {
    await expect(this.noRecords).toBeVisible();
    await expect(this.table.rows).toHaveCount(0);
  }

  async clickDelete(employeeId: string): Promise<void> {
    await this.rowFor(employeeId).locator('.oxd-table-cell-actions button:has(i.bi-trash)').click();
    await expect(this.confirmDialog.root).toBeVisible();
  }

  async deleteById(employeeId: string): Promise<void> {
    await this.searchById(employeeId);
    await this.clickDelete(employeeId);
    await this.confirmDialog.confirm();
    await this.toast.expectMessage(Messages.toast.deleted);
  }
}
