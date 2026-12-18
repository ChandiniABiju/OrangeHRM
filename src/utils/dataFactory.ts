import { randomDigits, randomLetters, pick, capitalize } from './random';

export interface LoginDetails {
  username: string;
  password: string;
  status: 'Enabled' | 'Disabled';
}

export interface EmployeeData {
  firstName: string;
  middleName?: string;
  lastName: string;
  /** Business employee id shown in PIM (max 10 chars in OrangeHRM). */
  employeeId: string;
  login?: LoginDetails;
}

const FIRST_NAMES = ['Ava', 'Liam', 'Noah', 'Emma', 'Mia', 'Arjun', 'Diya', 'Kabir', 'Zara', 'Leo'];

/**
 * Every generated value carries a random token so tests never collide on the shared demo instance,
 * and test-created records are easy to spot (last names start with "Qa").
 */
export function buildLogin(overrides: Partial<LoginDetails> = {}): LoginDetails {
  return {
    username: `qa.${randomLetters(6)}${randomDigits(4)}`,
    password: `Qa!${capitalize(randomLetters(5))}${randomDigits(4)}`,
    status: 'Enabled',
    ...overrides,
  };
}

export function buildEmployee(overrides: Partial<EmployeeData> = {}, options: { withLogin?: boolean } = {}): EmployeeData {
  return {
    firstName: pick(FIRST_NAMES),
    middleName: '',
    lastName: `Qa${capitalize(randomLetters(8))}`,
    employeeId: randomDigits(9),
    ...(options.withLogin ? { login: buildLogin() } : {}),
    ...overrides,
  };
}

export function buildPersonalDetailsUpdate() {
  return {
    middleName: capitalize(randomLetters(6)),
    otherId: `OID-${randomDigits(5)}`,
    driversLicense: `DL${randomDigits(8)}`,
    nationality: pick(['Indian', 'Canadian', 'British', 'Australian']),
    maritalStatus: pick(['Single', 'Married']),
    gender: pick(['Male', 'Female'] as const),
  };
}
