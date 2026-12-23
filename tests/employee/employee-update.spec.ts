import { test, expect } from '@fixtures/test';
import { Tag } from '@constants/tags';
import { buildPersonalDetailsUpdate } from '@utils/dataFactory';
import { randomLetters, capitalize } from '@utils/random';

test.describe('Employee update', { tag: Tag.employee }, () => {
  test('admin can update personal details and changes persist', { tag: [Tag.smoke, Tag.regression] }, async ({
    page,
    personalDetailsPage,
    testData,
  }) => {
    const { empNumber } = await testData.createEmployee();
    const changes = { ...buildPersonalDetailsUpdate(), nationality: 'Canadian' };

    await personalDetailsPage.openFor(empNumber);
    await personalDetailsPage.update(changes);

    await test.step('values persist after reload', async () => {
      await page.reload();
      await personalDetailsPage.waitForLoaded();
      await personalDetailsPage.expectDetails(changes);
    });
  });

  test('renamed employee is reflected in the PIM list', { tag: Tag.regression }, async ({
    page,
    personalDetailsPage,
    employeeListPage,
    testData,
  }) => {
    const { data, empNumber } = await testData.createEmployee();
    const newLastName = `Qa${capitalize(randomLetters(8))}`;

    await personalDetailsPage.openFor(empNumber);
    await personalDetailsPage.update({ lastName: newLastName });
    // The profile header is only re-fetched on navigation, not after an in-place save.
    await page.reload();
    await personalDetailsPage.waitForLoaded();
    await expect(personalDetailsPage.profileName).toHaveText(`${data.firstName} ${newLastName}`);

    await employeeListPage.open();
    await employeeListPage.searchById(data.employeeId);
    await employeeListPage.expectEmployeeListed(data.employeeId, { lastName: newLastName });
  });
});
