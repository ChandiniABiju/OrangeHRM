import { test, expect } from '@fixtures/test';
import { env } from '@config/env';
import { Messages } from '@constants/messages';
import { Routes } from '@constants/routes';
import { Tag } from '@constants/tags';

// Authentication tests must start logged out.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', { tag: Tag.auth }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('admin can log in with valid credentials', { tag: [Tag.smoke, Tag.regression] }, async ({ loginPage, dashboardPage }) => {
    await loginPage.loginSuccessfully(env.admin.username, env.admin.password);
    await dashboardPage.expectLoaded();
    await expect(dashboardPage.topBar.userName).not.toBeEmpty();
  });

  test('login is rejected with an invalid password', { tag: [Tag.regression, Tag.negative] }, async ({ loginPage }) => {
    await loginPage.login(env.admin.username, 'wrong-password');
    await expect(loginPage.alert).toHaveText(Messages.invalidCredentials);
    await loginPage.expectOnLoginPage();
  });

  test('login is rejected for an unknown user', { tag: [Tag.regression, Tag.negative] }, async ({ loginPage }) => {
    await loginPage.login(`ghost.${Date.now()}`, 'Whatever123!');
    await expect(loginPage.alert).toHaveText(Messages.invalidCredentials);
  });

  test('username and password are required', { tag: [Tag.regression, Tag.negative] }, async ({ loginPage }) => {
    await loginPage.submit.click();
    await expect(loginPage.fieldError('Username')).toHaveText(Messages.required);
    await expect(loginPage.fieldError('Password')).toHaveText(Messages.required);
    await loginPage.expectOnLoginPage();
  });

  test('user can log out and the session is invalidated', { tag: [Tag.smoke, Tag.regression] }, async ({ page, loginPage, dashboardPage }) => {
    await loginPage.loginSuccessfully(env.admin.username, env.admin.password);
    await dashboardPage.topBar.logout();
    await loginPage.expectOnLoginPage();

    await page.goto(Routes.dashboard);
    await loginPage.expectOnLoginPage();
  });

  test('protected pages redirect anonymous users to login', { tag: [Tag.regression, Tag.negative] }, async ({ page, loginPage }) => {
    await page.goto(Routes.pimEmployeeList);
    await loginPage.expectOnLoginPage();
  });
});
