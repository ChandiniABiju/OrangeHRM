import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

/**
 * Loads `env/.env.<TEST_ENV>` (default: qa) and exposes a typed, validated config.
 * Variables already present in process.env (CI secrets, shell overrides) take precedence.
 */
export const TEST_ENV = process.env.TEST_ENV ?? 'qa';

const envFile = path.resolve(__dirname, '..', 'env', `.env.${TEST_ENV}`);
if (!fs.existsSync(envFile)) {
  throw new Error(`Unknown TEST_ENV "${TEST_ENV}": ${envFile} does not exist. See env/.env.example.`);
}
dotenv.config({ path: envFile, quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name} (env file: ${envFile})`);
  return value;
}

function num(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (Number.isNaN(value)) throw new Error(`Environment variable ${name} must be a number, got "${raw}"`);
  return value;
}

export const env = {
  name: TEST_ENV,
  baseURL: required('BASE_URL').replace(/\/$/, ''),
  admin: {
    username: required('ADMIN_USERNAME'),
    password: required('ADMIN_PASSWORD'),
  },
  headless: (process.env.HEADLESS ?? 'true') !== 'false',
  workers: num('WORKERS', 2),
  retries: process.env.CI ? Math.max(num('RETRIES', 0), 1) : num('RETRIES', 0),
  timeouts: {
    test: num('TEST_TIMEOUT', 90_000),
    expect: num('EXPECT_TIMEOUT', 15_000),
    action: num('ACTION_TIMEOUT', 20_000),
    navigation: num('NAVIGATION_TIMEOUT', 45_000),
  },
  browsers: (process.env.BROWSERS ?? 'chromium').split(',').map((b) => b.trim()).filter(Boolean),
} as const;

export const ADMIN_STORAGE_STATE = path.resolve(__dirname, '..', '.auth', `admin-${TEST_ENV}.json`);
