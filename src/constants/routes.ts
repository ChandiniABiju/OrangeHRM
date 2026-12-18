/** Application paths, relative to BASE_URL. */
export const Routes = {
  login: '/web/index.php/auth/login',
  dashboard: '/web/index.php/dashboard/index',
  pimEmployeeList: '/web/index.php/pim/viewEmployeeList',
  pimAddEmployee: '/web/index.php/pim/addEmployee',
  pimPersonalDetails: (empNumber: number) => `/web/index.php/pim/viewPersonalDetails/empNumber/${empNumber}`,
  adminSystemUsers: '/web/index.php/admin/viewSystemUsers',
  myInfo: '/web/index.php/pim/viewMyDetails',
} as const;

export const ApiRoutes = {
  employees: '/web/index.php/api/v2/pim/employees',
  users: '/web/index.php/api/v2/admin/users',
} as const;
