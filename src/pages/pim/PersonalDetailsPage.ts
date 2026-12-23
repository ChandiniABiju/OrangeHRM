import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { Routes } from '@constants/routes';
import { Messages } from '@constants/messages';
import { chooseOption, inputByLabel, replaceValue, selectedOptionByLabel } from '@components/FormControls';

export interface PersonalDetailsUpdate {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  otherId?: string;
  driversLicense?: string;
  nationality?: string;
  maritalStatus?: string;
  gender?: 'Male' | 'Female';
}

/** Personal Details tab (PIM > employee, and My Info for the logged-in user). */
export class PersonalDetailsPage extends BasePage {
  protected readonly path = undefined;
  readonly heading: Locator;
  readonly form: Locator;
  readonly profileName: Locator;
  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly employeeId: Locator;
  readonly otherId: Locator;
  readonly driversLicense: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Personal Details' });
    this.form = page.locator('form').filter({ has: page.locator('input[name="firstName"]') });
    this.profileName = page.locator('.orangehrm-edit-employee-name h6');
    this.firstName = this.form.locator('input[name="firstName"]');
    this.middleName = this.form.locator('input[name="middleName"]');
    this.lastName = this.form.locator('input[name="lastName"]');
    this.employeeId = inputByLabel(this.form, 'Employee Id');
    this.otherId = inputByLabel(this.form, 'Other Id');
    this.driversLicense = inputByLabel(this.form, "Driver's License Number");
    this.saveButton = this.form.getByRole('button', { name: 'Save' });
  }

  async openFor(empNumber: number): Promise<void> {
    await this.page.goto(Routes.pimPersonalDetails(empNumber));
    await this.waitForLoaded();
  }

  /** Form values are fetched after render; wait until the first name is populated. */
  async waitForLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.firstName).not.toHaveValue('');
  }

  selectedValue = (label: 'Nationality' | 'Marital Status') => selectedOptionByLabel(this.form, label);

  genderRadio = (gender: 'Male' | 'Female') =>
    this.form
      .locator('.oxd-radio-wrapper')
      .filter({ has: this.page.locator('label', { hasText: new RegExp(`^${gender}$`) }) })
      .locator('input');

  async update(data: PersonalDetailsUpdate): Promise<void> {
    if (data.firstName !== undefined) await replaceValue(this.firstName, data.firstName);
    if (data.middleName !== undefined) await replaceValue(this.middleName, data.middleName);
    if (data.lastName !== undefined) await replaceValue(this.lastName, data.lastName);
    if (data.otherId !== undefined) await replaceValue(this.otherId, data.otherId);
    if (data.driversLicense !== undefined) await replaceValue(this.driversLicense, data.driversLicense);
    if (data.nationality) await chooseOption(this.form, 'Nationality', data.nationality);
    if (data.maritalStatus) await chooseOption(this.form, 'Marital Status', data.maritalStatus);
    if (data.gender) await this.genderRadio(data.gender).check({ force: true });
    await Promise.all([
      this.saveButton.click(),
      this.toast.expectMessage(Messages.toast.updated),
    ]);
    await this.expectDetails(data);
  }

  async expectDetails(data: PersonalDetailsUpdate): Promise<void> {
    if (data.firstName !== undefined) await expect(this.firstName).toHaveValue(data.firstName);
    if (data.middleName !== undefined) await expect(this.middleName).toHaveValue(data.middleName);
    if (data.lastName !== undefined) await expect(this.lastName).toHaveValue(data.lastName);
    if (data.otherId !== undefined) await expect(this.otherId).toHaveValue(data.otherId);
    if (data.driversLicense !== undefined) await expect(this.driversLicense).toHaveValue(data.driversLicense);
    if (data.nationality) await expect(this.selectedValue('Nationality')).toHaveText(data.nationality);
    if (data.maritalStatus) await expect(this.selectedValue('Marital Status')).toHaveText(data.maritalStatus);
    if (data.gender) await expect(this.genderRadio(data.gender)).toBeChecked();
  }
}
