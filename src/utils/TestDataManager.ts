import type { OrangeHrmApi } from '@api/OrangeHrmApi';
import type { UserRole } from '@constants/roles';
import { buildEmployee, type EmployeeData } from './dataFactory';

export interface SeededEmployee {
  data: EmployeeData;
  empNumber: number;
}

/**
 * Creates prerequisite data through the API and guarantees cleanup after each test,
 * even when the test fails half-way. Records created through the UI can be registered with track().
 */
export class TestDataManager {
  private readonly created = new Set<number>();
  private readonly createdEmployeeIds = new Set<string>();

  constructor(private readonly api: OrangeHrmApi) {}

  async createEmployee(
    overrides: Partial<EmployeeData> = {},
    options: { withLogin?: boolean; role?: UserRole } = {},
  ): Promise<SeededEmployee> {
    const data = buildEmployee(overrides, { withLogin: options.withLogin });
    const employee = await this.api.createEmployee(data);
    this.track(employee.empNumber);
    if (data.login) await this.api.createUser(employee.empNumber, data.login, options.role ?? 'ESS');
    return { data, empNumber: employee.empNumber };
  }

  track(empNumber: number): void {
    this.created.add(empNumber);
  }

  trackEmployeeId(employeeId: string): void {
    this.createdEmployeeIds.add(employeeId);
  }

  /** Marks a record as already removed (e.g. deleted by the test itself). */
  untrack(empNumber: number): void {
    this.created.delete(empNumber);
  }

  async cleanup(): Promise<void> {
    if (this.created.size === 0 && this.createdEmployeeIds.size === 0) return;

    const employeeIds = [...this.createdEmployeeIds];
    const employeesById = await Promise.all(
      employeeIds.map((employeeId) => this.api.findEmployees(employeeId)),
    );
    const empNumbers = new Set(this.created);
    for (const [index, employees] of employeesById.entries()) {
      const employeeId = employeeIds[index];
      for (const employee of employees) {
        if (employee.employeeId === employeeId) empNumbers.add(employee.empNumber);
      }
    }

    if (empNumbers.size > 0) {
      const response = await this.api.deleteEmployees([...empNumbers]);
      if (!response.ok()) {
        throw new Error(
          `Test-data cleanup failed: HTTP ${response.status()} ${await response.text()}`,
        );
      }
    }
    this.created.clear();
    this.createdEmployeeIds.clear();
  }
}
