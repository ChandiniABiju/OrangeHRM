export type UserRole = 'Admin' | 'ESS';

/** OrangeHRM user role ids used by the admin/users API. */
export const RoleIds: Record<UserRole, number> = { Admin: 1, ESS: 2 };

/** Main menu entries each role is expected to see (OrangeHRM 5.x defaults). */
export const MenuByRole: Record<UserRole, string[]> = {
  Admin: ['Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info', 'Performance', 'Dashboard', 'Directory', 'Maintenance', 'Claim', 'Buzz'],
  ESS: ['Leave', 'Time', 'My Info', 'Performance', 'Dashboard', 'Directory', 'Claim', 'Buzz'],
};

/** Modules that must never be reachable by an ESS user. */
export const AdminOnlyModules = ['Admin', 'PIM', 'Recruitment', 'Maintenance'];
