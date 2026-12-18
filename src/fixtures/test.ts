import { test as base, type BrowserContext } from '@playwright/test';
import { env } from '@config/env';
import { OrangeHrmApi } from '@api/OrangeHrmApi';
import { TestDataManager } from '@utils/TestDataManager';
import { createPages, type Pages } from './pages';

/** Logged-in session for an additional user, isolated from the default (admin) context. */
export type UserSession = Pages & { api: OrangeHrmApi };

type Fixtures = Omit<Pages, 'page'> & {
  /** API client authenticated as the default page's user (admin, via storage state). */
  api: OrangeHrmApi;
  /** API-backed test data with automatic cleanup. */
  testData: TestDataManager;
  /** Opens a fresh browser context and logs in through the UI as the given user. */
  loginAs: (username: string, password: string) => Promise<UserSession>;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(createPages(page).loginPage),
  dashboardPage: async ({ page }, use) => use(createPages(page).dashboardPage),
  addEmployeePage: async ({ page }, use) => use(createPages(page).addEmployeePage),
  employeeListPage: async ({ page }, use) => use(createPages(page).employeeListPage),
  personalDetailsPage: async ({ page }, use) => use(createPages(page).personalDetailsPage),
  systemUsersPage: async ({ page }, use) => use(createPages(page).systemUsersPage),

  api: async ({ page }, use) => use(new OrangeHrmApi(page.request)),

  testData: async ({ api }, use) => {
    const manager = new TestDataManager(api);
    await use(manager);
    await manager.cleanup();
  },

  loginAs: async ({ browser, contextOptions }, use, testInfo) => {
    const contexts: BrowserContext[] = [];

    await use(async (username, password) => {
      const context = await browser.newContext({
        ...contextOptions,
        baseURL: env.baseURL,
        viewport: { width: 1440, height: 900 },
        storageState: { cookies: [], origins: [] },
      });
      contexts.push(context);
      const pages = createPages(await context.newPage());
      await pages.loginPage.open();
      await pages.loginPage.loginSuccessfully(username, password);
      return { ...pages, api: new OrangeHrmApi(context.request) };
    });

    // Secondary contexts are not covered by the built-in screenshot option; capture them on failure.
    for (const [index, context] of contexts.entries()) {
      if (testInfo.status !== testInfo.expectedStatus) {
        for (const page of context.pages()) {
          await testInfo.attach(`user-session-${index + 1}`, {
            body: await page.screenshot({ fullPage: true }).catch(() => Buffer.alloc(0)),
            contentType: 'image/png',
          });
        }
      }
      await context.close();
    }
  },
});

export { expect } from '@playwright/test';
