import { expect, type Locator, type Page } from '@playwright/test';
import { CookieConsent } from './components/CookieConsent';

export class SearchResultsPage {
  private readonly page: Page;
  private readonly cookies: CookieConsent;

  readonly resultsHeading: Locator;
  readonly lotCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.resultsHeading = page.getByRole('heading').first();
    this.lotCards = page
      .locator('[data-testid*="lot" i], [data-testid*="Lot" i]')
      .filter({ has: page.locator('a') });
  }

  async expectOpened(): Promise<void> {
    await this.cookies.acceptIfPresent();
    await expect(this.page).toHaveURL(/\/en\/s\?q=train/i, { timeout: 20000 });

    // Ensure results are rendered (at least 2 lots).
    const lotLinks = this.page.locator('a[href*="/l/"]');
    await expect
      .poll(async () => await lotLinks.count(), { timeout: 20000 })
      .toBeGreaterThan(1);
  }

  async openSecondLot(): Promise<void> {
    await this.cookies.acceptIfPresent();

    // Strategy 1: use any "lot card" test ids if present.
    const cards = this.lotCards;
    if (await cards.count().catch(() => 0) >= 2) {
      await cards.nth(1).locator('a').first().click();
      return;
    }

    // Strategy 2: fallback to the second link that looks like a lot details URL.
    const lotLinks = this.page.locator('a[href*="/l/"]');
    await expect
      .poll(async () => await lotLinks.count(), { timeout: 20000 })
      .toBeGreaterThan(1);
    await lotLinks.nth(1).click();
  }
}

