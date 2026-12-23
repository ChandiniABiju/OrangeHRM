import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "../BasePage";
import { Routes } from "@constants/routes";
import { Messages } from "@constants/messages";
import {
  fieldError,
  inputByLabel,
  replaceValue,
} from "@components/FormControls";
import type { EmployeeData } from "@utils/dataFactory";

export class AddEmployeePage extends BasePage {
  protected readonly path = Routes.pimAddEmployee;
  readonly form: Locator;
  readonly firstName: Locator;
  readonly middleName: Locator;
  readonly lastName: Locator;
  readonly employeeId: Locator;
  readonly createLoginToggle: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.locator("form");
    this.firstName = this.form.locator('input[name="firstName"]');
    this.middleName = this.form.locator('input[name="middleName"]');
    this.lastName = this.form.locator('input[name="lastName"]');
    this.employeeId = inputByLabel(this.form, "Employee Id");
    this.createLoginToggle = this.form.locator(".oxd-switch-input");
    this.saveButton = this.form.getByRole("button", { name: "Save" });
  }

  /** Validation message of a labelled field (Employee Id, Username, Password, ...). */
  fieldError = (label: string) => fieldError(this.form, label);
  input = (
    label: "Username" | "Password" | "Confirm Password" | "Employee Id",
  ) => inputByLabel(this.form, label);

  /** Name inputs share one "Employee Full Name" label, so locate their errors from the input itself. */
  nameError = (input: Locator) =>
    input
      .locator('xpath=ancestor::div[contains(@class,"oxd-input-group")][1]')
      .locator(".oxd-input-field-error-message");

  async fill(employee: EmployeeData): Promise<void> {
    await this.firstName.fill(employee.firstName);
    await this.middleName.fill(employee.middleName ?? "");
    await this.lastName.fill(employee.lastName);
    // Employee Id is pre-populated asynchronously with a generated value; wait for it before overwriting.
    await expect(this.employeeId).not.toHaveValue("");
    await replaceValue(this.employeeId, employee.employeeId);

    if (employee.login) {
      await this.createLoginToggle.click();
      await inputByLabel(this.form, "Username").fill(employee.login.username);
      await this.form
        .locator(".oxd-radio-wrapper")
        .filter({ hasText: employee.login.status })
        .locator("input")
        .check({ force: true });
      await inputByLabel(this.form, "Password").fill(employee.login.password);
      await inputByLabel(this.form, "Confirm Password").fill(
        employee.login.password,
      );
    }
  }

  /** Saves the form and returns the new employee's internal empNumber parsed from the redirect URL. */
  async save(): Promise<number> {
    const detailsUrl = /viewPersonalDetails\/empNumber\/\d+/;
    await Promise.all([
      this.saveButton.click(),
      this.toast.expectMessage(Messages.toast.saved),
      this.page.waitForURL(detailsUrl),
    ]);

    const empNumber = this.page.url().match(/empNumber\/(\d+)/)?.[1];
    if (!empNumber) {
      throw new Error(`Employee was saved but no empNumber was found in URL: ${this.page.url()}`);
    }
    return Number(empNumber);
  }

  async create(employee: EmployeeData): Promise<number> {
    await this.open();
    await this.fill(employee);
    return this.save();
  }
}
