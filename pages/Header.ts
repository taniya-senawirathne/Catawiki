import { expect, type Locator, type Page } from '@playwright/test';
import { CookieConsent } from './components/CookieConsent';

export class Header {
  private readonly page: Page;
  private readonly cookies: CookieConsent;

  readonly navTabs: Locator;
  readonly categoriesButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    // Generic header nav list (tabs).
    this.navTabs = page.locator('header nav a, header nav button');

    // "Categories" entry in the header (may be a button or link).
    this.categoriesButton = page
      .getByRole('button', { name: /categories/i })
      .or(page.getByRole('link', { name: /categories/i }))
      .or(page.locator('button:has-text("Categories"), a:has-text("Categories")'))
      .first();
  }

  async openCategoriesDialog(): Promise<Locator> {
    await this.cookies.acceptIfPresent();
    await this.categoriesButton.click();

    // Categories dialog: generic dialog / popup / menu container.
    const dialog = this.page
      .getByRole('dialog')
      .or(this.page.locator('[role="menu"], [aria-label*="categories" i]'))
      .first();

    await expect(dialog).toBeVisible({ timeout: 10000 });
    return dialog;
  }

  async clickCategoryByName(name: string): Promise<void> {
    const dialog = await this.openCategoriesDialog();

    const categoryOption = dialog
      .getByRole('link', { name: new RegExp(name, 'i') })
      .or(dialog.getByRole('button', { name: new RegExp(name, 'i') }))
      .or(dialog.locator(`a:has-text("${name}")`))
      .first();

    await expect(categoryOption).toBeVisible({ timeout: 10000 });
    await categoryOption.click();
  }
}

