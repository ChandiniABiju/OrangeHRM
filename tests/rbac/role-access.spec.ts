import { test, expect } from '@fixtures/test';
import { Messages } from '@constants/messages';
import { AdminOnlyModules, MenuByRole } from '@constants/roles';
import { Routes } from '@constants/routes';
import { Tag } from '@constants/tags';

test.describe('Role-based access control', { tag: Tag.rbac }, () => {
  test('admin sees every module in the main menu', { tag: [Tag.smoke, Tag.regression] }, async ({ dashboardPage }) => {
    await dashboardPage.open();
    expect(await dashboardPage.sideMenu.names()).toEqual(expect.arrayContaining(MenuByRole.Admin));
  });

  test.describe('ESS user', () => {
    test('sees only self-service modules', { tag: [Tag.smoke, Tag.regression] }, async ({ testData, loginAs }) => {
      const { data } = await testData.createEmployee({}, { withLogin: true, role: 'ESS' });
      const ess = await loginAs(data.login!.username, data.login!.password);

      const menu = await ess.dashboardPage.sideMenu.names();
      expect(menu).toEqual(expect.arrayContaining(MenuByRole.ESS));
      for (const module of AdminOnlyModules) expect(menu, `ESS menu must not contain ${module}`).not.toContain(module);
    });

    for (const [name, route] of [
      ['Admin > System Users', Routes.adminSystemUsers],
      ['PIM > Add Employee', Routes.pimAddEmployee],
    ] as const) {
      test(`is blocked from ${name} by direct URL`, { tag: [Tag.regression, Tag.negative] }, async ({ testData, loginAs }) => {
        const { data } = await testData.createEmployee({}, { withLogin: true, role: 'ESS' });
        const ess = await loginAs(data.login!.username, data.login!.password);

        await ess.page.goto(route);
        await expect(
          ess.page.getByText(Messages.credentialRequired, { exact: true }),
        ).toBeVisible();
        for (const module of AdminOnlyModules) {
          await expect(ess.dashboardPage.sideMenu.item(module)).toHaveCount(0);
        }
      });
    }

    test('is denied by the admin API', { tag: [Tag.regression, Tag.negative] }, async ({ testData, loginAs }) => {
      const { data } = await testData.createEmployee({}, { withLogin: true, role: 'ESS' });
      const ess = await loginAs(data.login!.username, data.login!.password);

      expect((await ess.api.listUsers()).status()).toBe(403);
    });

    test('can view own profile in My Info', { tag: Tag.regression }, async ({ testData, loginAs }) => {
      const { data } = await testData.createEmployee({}, { withLogin: true, role: 'ESS' });
      const ess = await loginAs(data.login!.username, data.login!.password);

      await ess.dashboardPage.sideMenu.navigateTo('My Info');
      await ess.personalDetailsPage.waitForLoaded();
      await ess.personalDetailsPage.expectDetails({ firstName: data.firstName, lastName: data.lastName });
      await expect(ess.personalDetailsPage.employeeId).toHaveValue(data.employeeId);
    });
  });
});
