import { expect, type Locator, type Page } from '@playwright/test';
import { CookieConsent } from './components/CookieConsent';

export class HomePage {
  private readonly page: Page;
  private readonly cookies: CookieConsent;
  readonly navTabs: Locator;
  readonly categoriesButton: Locator;
  readonly categoriesDialog: Locator;
  readonly searchField: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    // Home page navigation tabs (This week, For you, Art, Interiors, ...).
    this.navTabs = page.locator('ul[role="tablist"] li[role="tab"] button');

    // "Categories" entry in the header (may be a button or link).
    this.categoriesButton = page
      .getByRole('button', { name: /categories/i })
      .or(page.getByRole('link', { name: /categories/i }))
      .or(page.locator('button:has-text("Categories"), a:has-text("Categories")'))
      .first();

    // Top search field in header.
    this.searchField = page
      .locator('input[type="search"]')
      .or(page.getByPlaceholder(/search/i))
      .or(page.getByRole('textbox', { name: /search/i }))
      .or(page.getByRole('textbox'))
      .first();

    // Magnifier button in/near search form.
    this.searchButton = page
      .locator('form:has(input) button[type="submit"]')
      .or(page.locator('button[aria-label*="search" i]'))
      .or(page.getByRole('button', { name: /search/i }))
      .first();

    // Categories dialog: generic dialog / popup / menu container.
    this.categoriesDialog = this.page
      .getByRole('dialog')
      .or(this.page.locator('[role="menu"], [aria-label*="categories" i]'))
      .first();
  }

  async goto(): Promise<void> {
    await this.page.goto(process.env.URL || '');
    await this.cookies.acceptIfPresent();

    // If Catawiki blocks this environment, fail fast with a clear reason.
    const accessDenied = this.page.getByRole('heading', { name: /access denied/i }).first();
    if (await accessDenied.isVisible().catch(() => false)) {
      throw new Error(
        'Catawiki returned an "Access Denied" page (likely bot protection / IP reputation). ' +
        'Run this test from a normal residential network/VPN where https://www.catawiki.com/en/ is reachable.'
      );
    }

    await expect(this.page).toHaveURL(/catawiki\.com\/en\/?/i);
  }

  async search(keyword: string): Promise<void> {
    await this.cookies.acceptIfPresent();

    // Some layouts mount the header search after hydration.
    await expect(this.searchField).toBeVisible({ timeout: 15000 });
    await this.searchField.fill(keyword);

    // Prefer clicking magnifier; fallback to Enter if button isn't usable.
    if (await this.searchButton.isVisible().catch(() => false)) {
      await this.searchButton.click();
    } else {
      await this.searchField.press('Enter');
    }
  }

  async goBackToHomebyLogo(): Promise<void> {
    await this.page.locator('header a[href="/en/"]').first().click();
    await expect(this.page).toHaveURL(/catawiki\.com\/en\/?/i);
  }

  async openCategoriesDialog(): Promise<Locator> {
    await this.cookies.acceptIfPresent();
    await this.categoriesButton.click();

    // Categories dialog: generic dialog / popup / menu container.


    await expect(this.categoriesDialog).toBeVisible({ timeout: 10000 });
    return this.categoriesDialog;
  }

  async getCategoriesListFromDialog(): Promise<string[]> {
    await this.categoriesDialog.waitFor({ state: 'visible' , timeout: 10000 });

    await this.page.waitForTimeout(2000);
    // All category name elements
    const categoryTitles = await this.page.locator(
      'ul.c-category-overview li.c-category-overview__item div a.c-category-card h4'
    );

    // Get each category name as text
    const categoryNames = await categoryTitles.allInnerTexts(); // e.g. ["Archaeology & Natural History", "Art", ...]

    return categoryNames;
  }

  async clickCategoryByName(name: string): Promise<void> {
    await this.openCategoriesDialog();

    const categoryOption = this.page
      .getByRole('link', { name: new RegExp(name, 'i') })
      .or(this.page.getByRole('button', { name: new RegExp(name, 'i') }))
      .or(this.page.locator(`a:has-text("${name}")`))
      .first();

    await expect(categoryOption).toBeVisible({ timeout: 10000 });
    await categoryOption.click();
  }

}

