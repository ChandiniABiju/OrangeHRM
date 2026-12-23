# OrangeHRM – Playwright Test Automation

End-to-end test automation for the **employee lifecycle** in [OrangeHRM](https://opensource-demo.orangehrmlive.com) (open-source demo, v5.x), built with **Playwright + TypeScript**.

| Area | Coverage |
|---|---|
| Authentication | Valid login, invalid password, unknown user, required fields, logout + session invalidation, anonymous redirect |
| Employee creation | Create via PIM (with/without login details), PIM list verification, mandatory fields, unique Employee Id, password confirmation |
| Role-based validation | Admin vs ESS menu, ESS receives OrangeHRM's `Credential Required` page message on restricted direct URLs, ESS gets `403` from admin API, ESS can see own profile in My Info |
| Employee update | Personal details (middle name, Other Id, licence, nationality, marital status, gender) persisted after reload; rename reflected in PIM list |
| Employee deletion | Delete from PIM list, cancel keeps record, API confirms removal, deleted employee can no longer log in |
| **E2E lifecycle** | One journey: admin login → create employee + ESS login → verify role → employee logs in with restricted access → admin updates → employee sees update → admin deletes → employee login rejected |

**Result:** 21 tests plus 1 setup. The default `chromium` project launches installed Google Chrome; the Playwright-bundled Chromium executable is not used.

---

## 1. Setup

**Prerequisites:** Node.js ≥ 18 (developed on Node 24), Git, and Google Chrome installed.

```bash
git clone <repo-url> orangehrm-playwright && cd orangehrm-playwright
npm ci                                  # install dependencies from the lock file
npx playwright install firefox webkit     # install only if selecting those optional projects
```

No further configuration is needed for the public demo; its credentials are already in `env/.env.qa`.

## 2. Execution

| Command | What it runs |
|---|---|
| `npm test` | Full suite against the default environment (`qa`) |
| `npm run test:qa` / `npm run test:staging` | Full suite against a specific environment |
| `npm run test:smoke` | Critical path only (`@smoke`) |
| `npm run test:regression` | Full regression (`@regression`) |
| `npm run test:e2e` | Employee lifecycle journey (`@e2e`) |
| `npm run test:auth` / `test:employee` / `test:rbac` | One feature area |
| `npm run test:headed` | Visible browser, single worker |
| `npm run test:debug` | Playwright Inspector |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | TypeScript compile check |

Filters can be combined, and anything after `--` goes to Playwright:

```bash
npx cross-env TEST_ENV=staging playwright test --grep "@rbac" --grep-invert "@negative"
npx cross-env BROWSERS=firefox playwright test --grep @smoke
npx playwright test tests/e2e --headed
```

Shell overrides take precedence over the env file:

```bash
# PowerShell
$env:TEST_ENV="staging"; $env:WORKERS="4"; npx playwright test
# bash
TEST_ENV=staging WORKERS=4 npx playwright test
```

To see the failure artifacts (screenshot, video, trace) on demand, run the intentional failure:

```bash
npx cross-env RUN_FAILURE_DEMO=true playwright test --grep @demo
```

## 3. Project structure

```
├── config/env.ts               # Loads env/.env.<TEST_ENV>, validates & types configuration
├── env/                        # One file per environment (+ .env.example template)
├── playwright.config.ts        # Projects, reporters, artifacts, timeouts – all driven by config/env.ts
├── src/
│   ├── api/OrangeHrmApi.ts     # REST client for test-data setup/teardown (uses the browser session)
│   ├── components/             # Reusable UI widgets: SideMenu, TopBar, Toast, DataTable, ConfirmDialog, FormControls
│   ├── constants/              # Routes, UI messages, roles & expected menus, tags
│   ├── fixtures/               # Custom Playwright fixtures (page objects, api, testData, loginAs)
│   ├── pages/                  # Page Objects: BasePage, LoginPage, DashboardPage, pim/*, admin/*
│   └── utils/                  # Data factory, random helpers, TestDataManager (auto-cleanup)
├── tests/
│   ├── setup/auth.setup.ts     # Logs in as admin once and saves the storage state
│   ├── auth/                   # Authentication
│   ├── employee/               # Create / update / delete
│   ├── rbac/                   # Role-based access control
│   ├── e2e/                    # Full employee lifecycle journey
│   └── demo/                   # Opt-in intentional failure for reporting demo
├── reports/                    # Generated output (git-ignored, except sample-run/)
│   └── sample-run/             # Committed reports from a real run (see §5)
└── .github/workflows/          # CI pipeline
```

## 4. Key design decisions

**Page Object Model with composition.**
- Every page extends `BasePage`. It provides `open()` and the shared `SideMenu`, `TopBar` and `Toast` components. Page-specific readiness is checked through the content under test instead of waiting for every global spinner to disappear.
- Widgets that repeat across pages, such as the data table, confirm dialog and `oxd-select` dropdowns, are separate components rather than being duplicated in each page.
- Page objects expose intent-level methods (`create(employee)`, `deleteById(id)`, `update(changes)`). Assertions about business outcomes stay in the specs.

**Label-based locators for a framework without test IDs.** OrangeHRM has no `data-testid` attributes, and its CSS classes are generic (`oxd-input`). `FormControls.fieldGroup()` locates a field by its exact visible label (`inputByLabel(form, 'Employee Id')`). This keeps locators readable and resistant to layout changes. Role- and placeholder-based locators are used wherever they exist.

**Fixtures instead of `beforeEach` boilerplate.** `src/fixtures/test.ts` extends Playwright's `test` with:
- **page objects**: injected by name, e.g. `async ({ addEmployeePage }) => …`.
- **`api`**: a REST client that reuses the admin browser session, so no separate token handling is needed.
- **`testData`**: creates prerequisite employees and users via the API and **always deletes them after the test**, even when the test fails. UI-created records are registered with `track()`.
- **`loginAs(user, pass)`**: opens a separate, isolated browser context logged in as another user. This is how admin and ESS are driven side by side in the same test. Failure screenshots of these extra contexts are attached automatically.

**UI for behaviour under test, API for preconditions.** The feature being tested is always exercised through the UI. Preconditions, such as an employee that will be updated or deleted, are created through OrangeHRM's own REST API in milliseconds. This keeps tests independent, parallel-safe and fast.

**One-time authentication.** `auth.setup.ts` logs in once and saves the storage state. Browser projects depend on it, so tests start already authenticated. Auth tests explicitly start with an empty state, and logout is tested in its own fresh session, so it never invalidates the shared admin session.

**Collision-free data on a shared, public instance.** `dataFactory` generates random names, employee IDs and usernames. Test records are recognisable (last names start with `Qa`), so parallel workers and other demo users never collide.

**Lifecycle as a single test with steps.** The end-to-end journey shares state (employee, credentials, session) across steps. It is one test with numbered `test.step()`s rather than a serial describe block. This avoids cross-test coupling, and the HTML report still shows each step with its duration. The individual features are also covered by independent, focused specs.

**Environment-based configuration.**
- `TEST_ENV` (default `qa`) selects `env/.env.<name>`. This sets the base URL, credentials, workers, retries, timeouts and browsers.
- `config/env.ts` validates the values and fails fast on missing or invalid ones.
- Real environment variables, such as CI secrets, always override the file.
- Adding an environment means adding one file.
- The demo credentials are committed only because they are public. For a real instance, keep the credentials in CI secrets or in the git-ignored `env/.env.local`.

**Tagging strategy.** Tags use Playwright's native `tag` option, so they appear in the HTML report and can be filtered there. They work on three axes:

| Axis | Tags | Purpose |
|---|---|---|
| Suite | `@smoke`, `@regression`, `@e2e` | *How much* to run (PR gate vs nightly) |
| Feature | `@auth`, `@employee`, `@rbac` | *Which area* changed |
| Type | `@negative` | Validation / error paths |

Tags are defined once in `src/constants/tags.ts`, which prevents typos.

**Stability.**
- There are no hard-coded sleeps. Every wait is a web-first assertion or a wait for the app's loading spinners.
- The suite retries once on `qa` and twice on `staging` and in CI. Flaky passes are reported as *flaky*, not hidden.
- Timeouts are configured per environment.

## 5. Reporting & observability

| Output | Location | When |
|---|---|---|
| HTML report (steps, tags, attachments, filters) | `reports/html/index.html` | Every run (`npm run report`) |
| Screenshot | `reports/test-results/<test>/test-failed-*.png` | On failure |
| Video | `reports/test-results/<test>/video.webm` | Retained on failure |
| Trace (DOM snapshots, network, console) | `reports/test-results/<test>/trace.zip` | Retained on failure – `npx playwright show-trace <zip>` |
| JUnit XML | `reports/junit/results.xml` | Every run (CI test summary) |
| JSON | `reports/json/results.json` | Every run (dashboards / custom tooling) |

The environment name and base URL are added to the report metadata.

**Committed sample reports** are in `reports/sample-run/`:
- `full-run/`: the complete suite on `qa` (Chromium). It has 22 passed and 1 skipped (the opt-in demo), and includes the HTML, JUnit and JSON output.
- `failure-demo/`: the intentional failure, showing the attached screenshot, video and trace in the HTML report.

To browse one, run `npx playwright show-report reports/sample-run/full-run/html`.

## 6. CI/CD (build artifacts)

`.github/workflows/playwright.yml` runs on push, on PRs (smoke suite only), nightly, and on manual dispatch (choose the environment and a tag).

The pipeline:
1. Runs `npm ci`.
2. Runs the type check.
3. Installs the browsers.
4. Runs the tests.
5. Uploads **build artifacts**: the HTML report, the failure screenshots, videos and traces, and the JUnit/JSON results.
6. Publishes a JUnit test summary on the run page.

Optional `ADMIN_USERNAME` and `ADMIN_PASSWORD` repository secrets override the env-file credentials.

## 7. Assumptions & notes

- The target is the public OrangeHRM 5.x demo. It is shared and is reset periodically, so all data is generated per test and cleaned up after it.
- The REST endpoints used for setup and cleanup (`/api/v2/pim/employees`, `/api/v2/admin/users`) are the ones the OrangeHRM UI itself calls.
- An employee created with "Create Login Details" gets the **ESS** role by default. The RBAC tests check that default role and the access it grants.
- Observed app behaviour: after saving a renamed employee, the profile header name is not refreshed until the page reloads. The test reloads before asserting.
