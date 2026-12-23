import { test, expect } from '@fixtures/test';
import { Messages } from '@constants/messages';
import { Tag } from '@constants/tags';
import { buildEmployee } from '@utils/dataFactory';

test.describe('Employee creation', { tag: Tag.employee }, () => {
  test('admin can add an employee and find it in the PIM list', { tag: [Tag.smoke, Tag.regression] }, async ({
    addEmployeePage,
    personalDetailsPage,
    employeeListPage,
    testData,
  }) => {
    const employee = buildEmployee({ middleName: 'Auto' });

    const empNumber = await test.step('create employee via Add Employee form', async () => {
      testData.trackEmployeeId(employee.employeeId);
      const id = await addEmployeePage.create(employee);
      testData.track(id);
      return id;
    });

    await test.step('personal details show the saved data', async () => {
      await personalDetailsPage.waitForLoaded();
      await personalDetailsPage.expectDetails(employee);
      await expect(personalDetailsPage.employeeId).toHaveValue(employee.employeeId);
      await expect(personalDetailsPage.profileName).toHaveText(`${employee.firstName} ${employee.lastName}`);
      expect(empNumber).toBeGreaterThan(0);
    });

    await test.step('employee is searchable in the PIM list', async () => {
      await employeeListPage.open();
      await employeeListPage.searchById(employee.employeeId);
      await employeeListPage.expectEmployeeListed(employee.employeeId, {
        firstAndMiddleName: `${employee.firstName} ${employee.middleName}`,
        lastName: employee.lastName,
      });
    });
  });

  test('first and last name are mandatory', { tag: [Tag.regression, Tag.negative] }, async ({ addEmployeePage, page }) => {
    await addEmployeePage.open();
    await addEmployeePage.saveButton.click();

    await expect(addEmployeePage.nameError(addEmployeePage.firstName)).toHaveText(Messages.required);
    await expect(addEmployeePage.nameError(addEmployeePage.lastName)).toHaveText(Messages.required);
    await expect(page).toHaveURL(/pim\/addEmployee/);
  });

  test('employee id must be unique', { tag: [Tag.regression, Tag.negative] }, async ({ addEmployeePage, testData }) => {
    const existing = await testData.createEmployee();

    await addEmployeePage.open();
    await addEmployeePage.fill(buildEmployee({ employeeId: existing.data.employeeId }));

    await expect(addEmployeePage.fieldError('Employee Id')).toHaveText(Messages.employeeIdExists);
  });

  test('login details enforce matching passwords', { tag: [Tag.regression, Tag.negative] }, async ({ addEmployeePage }) => {
    await addEmployeePage.open();
    await addEmployeePage.fill(buildEmployee({}, { withLogin: true }));
    await addEmployeePage.input('Confirm Password').fill('Mismatch!123');
    await addEmployeePage.saveButton.click();

    await expect(addEmployeePage.fieldError('Confirm Password')).toHaveText('Passwords do not match');
  });
});
