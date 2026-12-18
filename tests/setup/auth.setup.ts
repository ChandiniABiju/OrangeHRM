import { test as setup } from '@playwright/test';
import { env, ADMIN_STORAGE_STATE } from '@config/env';
import { LoginPage } from '@pages/LoginPage';

/** Logs in once as admin and stores the session so every test starts authenticated. */
setup('authenticate as admin', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.loginSuccessfully(env.admin.username, env.admin.password);
  await page.context().storageState({ path: ADMIN_STORAGE_STATE });
});
