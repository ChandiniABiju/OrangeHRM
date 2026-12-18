import { test, expect, type UserSession } from '@fixtures/test';
import { Messages } from '@constants/messages';
import { AdminOnlyModules, MenuByRole } from '@constants/roles';
import { Routes } from '@constants/routes';
import { Tag } from '@constants/tags';
import { buildEmployee, buildPersonalDetailsUpdate } from '@utils/dataFactory';

/**
 * Full employee lifecycle, entirely through the UI:
 * admin login -> create employee with ESS login -> verify role -> employee logs in with restricted access
 * -> admin updates employee -> employee sees the update -> admin deletes employee -> employee can no longer log in.
 *
 * Steps share state, so they run serially in one test with explicit test.step()s; the HTML report shows each step.
 */
test.describe('Employee lifecycle', { tag: [Tag.e2e, Tag.employee, Tag.rbac, Tag.auth] }, () => {
  test('create → role validation → update → delete', { tag: [Tag.smoke, Tag.regression] }, async ({
    page,
    loginPage,
    dashboardPage,
    addEmployeePage,
    personalDetailsPage,
    employeeListPage,
    systemUsersPage,
    testData,
    loginAs,
  }) => {
    const employee = buildEmployee({}, { withLogin: true });
    const login = employee.login!;
    const changes = buildPersonalDetailsUpdate();
    let ess: UserSession;

    await test.step('1. Authentication: admin session is active', async () => {
      await dashboardPage.open();
      await dashboardPage.expectLoaded();
    });

    await test.step('2. Creation: admin adds employee with login details', async () => {
      testData.track(await addEmployeePage.create(employee));
      await personalDetailsPage.waitForLoaded();
      await personalDetailsPage.expectDetails(employee);
    });

    await test.step('3. Role validation: user is provisioned as an enabled ESS user', async () => {
      await systemUsersPage.open();
      await systemUsersPage.searchByUsername(login.username);
      const row = await systemUsersPage.userRow(login.username);
      expect(row['User Role']).toBe('ESS');
      expect(row['Status']).toBe('Enabled');
      expect(row['Employee Name']).toBe(`${employee.firstName} ${employee.lastName}`);
    });

    await test.step('4. Role validation: employee logs in with restricted, self-service access', async () => {
      ess = await loginAs(login.username, login.password);
      const menu = await ess.dashboardPage.sideMenu.names();
      expect(menu).toEqual(expect.arrayContaining(MenuByRole.ESS));
      for (const module of AdminOnlyModules) expect(menu).not.toContain(module);

      await ess.page.goto(Routes.adminSystemUsers);
      await expect(ess.page.getByText(Messages.credentialRequired)).toBeVisible();
    });

    await test.step('5. Update: admin edits personal details', async () => {
      await employeeListPage.open();
      await employeeListPage.searchById(employee.employeeId);
      await employeeListPage.rowFor(employee.employeeId).click();
      await personalDetailsPage.waitForLoaded();
      await personalDetailsPage.update(changes);
      await page.reload();
      await personalDetailsPage.waitForLoaded();
      await personalDetailsPage.expectDetails(changes);
    });

    await test.step('6. Update: employee sees the change in My Info', async () => {
      await ess.page.goto(Routes.myInfo);
      await ess.personalDetailsPage.waitForLoaded();
      await ess.personalDetailsPage.expectDetails({ middleName: changes.middleName, otherId: changes.otherId });
    });

    await test.step('7. Deletion: admin deletes the employee', async () => {
      await employeeListPage.open();
      await employeeListPage.deleteById(employee.employeeId);
      await employeeListPage.searchById(employee.employeeId);
      await employeeListPage.expectNoRecords();
    });

    await test.step('8. Deletion: deleted employee can no longer log in', async () => {
      await ess.page.context().clearCookies();
      await ess.loginPage.open();
      await ess.loginPage.login(login.username, login.password);
      await expect(ess.loginPage.alert).toHaveText(Messages.invalidCredentials);
    });

    await test.step('9. Admin session is unaffected', async () => {
      await dashboardPage.open();
      await expect(loginPage.submit).toBeHidden();
      await expect(dashboardPage.topBar.breadcrumb).toHaveText('Dashboard');
    });
  });
});
