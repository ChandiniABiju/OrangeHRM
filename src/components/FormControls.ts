import { expect, type Locator, type Page } from '@playwright/test';

type Scope = Page | Locator;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** OrangeHRM renders every field as `.oxd-input-group` with a sibling <label>; match the label exactly. */
export function fieldGroup(scope: Scope, label: string): Locator {
  // `has` is evaluated relative to each group, so the inner locator must be page-rooted.
  return scope
    .locator('.oxd-input-group')
    .filter({ has: pageOf(scope).locator('label', { hasText: new RegExp(`^${escapeRegExp(label)}$`) }) });
}

function pageOf(scope: Scope): Page {
  return 'page' in scope && typeof scope.page === 'function' ? scope.page() : (scope as Page);
}

export function inputByLabel(scope: Scope, label: string): Locator {
  return fieldGroup(scope, label).locator('input');
}

export function fieldError(scope: Scope, label: string): Locator {
  return fieldGroup(scope, label).locator('.oxd-input-field-error-message');
}

export function selectedOptionByLabel(scope: Scope, label: string): Locator {
  return fieldGroup(scope, label).locator('.oxd-select-text-input');
}

/** Opens a custom `oxd-select` dropdown and picks an option by its exact text. */
export async function chooseOption(scope: Scope, label: string, option: string): Promise<void> {
  const group = fieldGroup(scope, label);
  await expect(group).toHaveCount(1);
  await expect(group).toBeVisible();
  await group.locator('.oxd-select-text').click();

  const dropdown = pageOf(scope).locator('.oxd-select-dropdown:visible');
  await expect(dropdown).toHaveCount(1);
  const target = dropdown.getByRole('option', { name: option, exact: true });
  await expect(target).toBeVisible();
  await target.click();
  await expect(selectedOptionByLabel(scope, label)).toHaveText(option);
}

/** Clears and types into an input; OrangeHRM inputs keep stale values with plain fill() on some fields. */
export async function replaceValue(input: Locator, value: string): Promise<void> {
  await input.click();
  await input.press('ControlOrMeta+a');
  await input.press('Backspace');
  if (value) await input.fill(value);
}
