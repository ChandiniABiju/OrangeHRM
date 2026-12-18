/**
 * Tagging strategy (filter with `--grep` / `--grep-invert`):
 *  - Suite level:   @smoke (fast, critical path), @regression (full coverage), @e2e (multi-step journeys)
 *  - Feature level: @auth, @employee, @rbac
 *  - Type level:    @negative (validation / error paths)
 */
export const Tag = {
  smoke: '@smoke',
  regression: '@regression',
  e2e: '@e2e',
  auth: '@auth',
  employee: '@employee',
  rbac: '@rbac',
  negative: '@negative',
} as const;
