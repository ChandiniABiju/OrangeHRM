import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { ApiRoutes } from '@constants/routes';
import { RoleIds, type UserRole } from '@constants/roles';
import type { EmployeeData, LoginDetails } from '@utils/dataFactory';

export interface ApiEmployee {
  empNumber: number;
  employeeId: string;
  firstName: string;
  middleName: string;
  lastName: string;
}

/**
 * Thin client over OrangeHRM's internal REST API (the same endpoints the Vue UI calls).
 * It authenticates with the session cookie of the browser context it was created from, so it
 * runs with the same permissions as the logged-in user. Used for fast test-data setup/teardown;
 * behaviour under test is always exercised through the UI.
 */
export class OrangeHrmApi {
  constructor(private readonly request: APIRequestContext) {}

  private async json<T>(response: APIResponse, action: string): Promise<T> {
    expect(response.ok(), `${action} failed: HTTP ${response.status()} ${await response.text()}`).toBeTruthy();
    return (await response.json()).data as T;
  }

  async createEmployee(employee: EmployeeData): Promise<ApiEmployee> {
    const response = await this.request.post(ApiRoutes.employees, {
      data: {
        firstName: employee.firstName,
        middleName: employee.middleName ?? '',
        lastName: employee.lastName,
        employeeId: employee.employeeId,
        empPicture: null,
      },
    });
    return this.json<ApiEmployee>(response, 'Create employee');
  }

  async createUser(empNumber: number, login: LoginDetails, role: UserRole = 'ESS'): Promise<{ id: number }> {
    const response = await this.request.post(ApiRoutes.users, {
      data: {
        username: login.username,
        password: login.password,
        status: login.status === 'Enabled',
        userRoleId: RoleIds[role],
        empNumber,
      },
    });
    return this.json<{ id: number }>(response, 'Create user');
  }

  async findEmployees(nameOrId: string): Promise<ApiEmployee[]> {
    const response = await this.request.get(ApiRoutes.employees, {
      params: { nameOrId, limit: 50, offset: 0, includeEmployees: 'onlyCurrent' },
    });
    return this.json<ApiEmployee[]>(response, 'Search employees');
  }

  /** Returns the raw response so callers can assert on authorisation failures (e.g. 403 for ESS). */
  listUsers(): Promise<APIResponse> {
    return this.request.get(ApiRoutes.users, { params: { limit: 1, offset: 0 } });
  }

  async deleteEmployees(empNumbers: number[]): Promise<APIResponse> {
    return this.request.delete(ApiRoutes.employees, { data: { ids: empNumbers } });
  }
}
