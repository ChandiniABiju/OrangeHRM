import type { Page } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { DashboardPage } from '@pages/DashboardPage';
import { AddEmployeePage } from '@pages/pim/AddEmployeePage';
import { EmployeeListPage } from '@pages/pim/EmployeeListPage';
import { PersonalDetailsPage } from '@pages/pim/PersonalDetailsPage';
import { SystemUsersPage } from '@pages/admin/SystemUsersPage';

/** All page objects bound to one browser page; used for the default page and extra user sessions. */
export function createPages(page: Page) {
  return {
    page,
    loginPage: new LoginPage(page),
    dashboardPage: new DashboardPage(page),
    addEmployeePage: new AddEmployeePage(page),
    employeeListPage: new EmployeeListPage(page),
    personalDetailsPage: new PersonalDetailsPage(page),
    systemUsersPage: new SystemUsersPage(page),
  };
}

export type Pages = ReturnType<typeof createPages>;
