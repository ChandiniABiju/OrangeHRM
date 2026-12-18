import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Routes } from '@constants/routes';
import { fieldError } from '@components/FormControls';

export class LoginPage extends BasePage {
  protected readonly path = Routes.login;
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly alert: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.submit = page.getByRole('button', { name: 'Login' });
    this.alert = page.locator('.oxd-alert-content-text');
  }

  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }

  /** Logs in and waits until the dashboard and main menu have rendered. */
  async loginSuccessfully(username: string, password: string): Promise<void> {
    await this.login(username, password);
    await expect(this.page).toHaveURL(new RegExp(Routes.dashboard));
    await expect(this.sideMenu.items.first()).toBeVisible();
  }

  fieldError = (label: 'Username' | 'Password') => fieldError(this.page, label);

  async expectOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(Routes.login));
    await expect(this.submit).toBeVisible();
  }
}
