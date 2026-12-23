import type { Page } from "@playwright/test";
import { SideMenu } from "@components/SideMenu";
import { TopBar } from "@components/TopBar";
import { Toast } from "@components/Toast";

export abstract class BasePage {
  readonly sideMenu: SideMenu;
  readonly topBar: TopBar;
  readonly toast: Toast;

  /** Path used by open(); pages reached only through navigation leave it undefined. */
  protected abstract readonly path: string | undefined;

  constructor(readonly page: Page) {
    this.sideMenu = new SideMenu(page);
    this.topBar = new TopBar(page);
    this.toast = new Toast(page);
  }

  async open(): Promise<void> {
    if (!this.path)
      throw new Error(`${this.constructor.name} has no direct path`);
    await this.page.goto(this.path);
  }
}
