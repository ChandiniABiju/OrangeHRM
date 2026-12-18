import { test, expect } from '@fixtures/test';

/**
 * Deliberately failing test that demonstrates failure observability (screenshot, video, trace,
 * error context in the HTML report). Skipped unless RUN_FAILURE_DEMO=true; tagged @demo so it can
 * also be excluded explicitly with --grep-invert @demo.
 */
test.describe('Reporting demo', { tag: '@demo' }, () => {
  test.skip(process.env.RUN_FAILURE_DEMO !== 'true', 'Set RUN_FAILURE_DEMO=true to run the failure demo');

  test('intentional failure captures screenshot, video and trace', async ({ dashboardPage }) => {
    await dashboardPage.open();
    await expect(dashboardPage.topBar.breadcrumb, 'intentional failure for the report demo').toHaveText('Not The Dashboard', {
      timeout: 3_000,
    });
  });
});
