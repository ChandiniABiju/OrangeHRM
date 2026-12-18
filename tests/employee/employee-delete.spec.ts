import { test, expect } from '@fixtures/test';
import { Tag } from '@constants/tags';

test.describe('Employee deletion', { tag: Tag.employee }, () => {
  test('admin can delete an employee from the PIM list', { tag: [Tag.smoke, Tag.regression] }, async ({
    employeeListPage,
    api,
    testData,
  }) => {
    const { data, empNumber } = await testData.createEmployee();

    await employeeListPage.open();
    await employeeListPage.deleteById(data.employeeId);
    testData.untrack(empNumber);

    await employeeListPage.searchById(data.employeeId);
    await employeeListPage.expectNoRecords();
    expect(await api.findEmployees(data.employeeId)).toHaveLength(0);
  });

  test('cancelling the confirmation keeps the employee', { tag: [Tag.regression, Tag.negative] }, async ({
    employeeListPage,
    testData,
  }) => {
    const { data } = await testData.createEmployee();

    await employeeListPage.open();
    await employeeListPage.searchById(data.employeeId);
    await employeeListPage.clickDelete(data.employeeId);
    await employeeListPage.confirmDialog.cancel();

    await expect(employeeListPage.confirmDialog.root).toBeHidden();
    await employeeListPage.searchById(data.employeeId);
    await employeeListPage.expectEmployeeListed(data.employeeId);
  });
});
