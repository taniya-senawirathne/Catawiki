import { expect, type Locator, type Page } from '@playwright/test';
import { CookieConsent } from './components/CookieConsent';

async function firstNonEmptyText(candidates: Locator[]): Promise<string> {
  for (const loc of candidates) {
    try {
      const first = loc.first();
      if (await first.isVisible({ timeout: 1000 })) {
        const txt = (await first.innerText()).trim();
        if (txt) return txt;
      }
    } catch {
      // ignore and try next candidate
    }
  }
  return '';
}

export class LotPage {
  private readonly page: Page;
  private readonly cookies: CookieConsent;

  readonly lotName: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cookies = new CookieConsent(page);

    this.lotName = page.getByRole('heading', { level: 1 }).first();
  }

  async expectOpened(): Promise<void> {
    await this.cookies.acceptIfPresent();
    await expect(this.page).toHaveURL(/\/l\//i, { timeout: 20000 });
    await expect(this.lotName).toBeVisible({ timeout: 20000 });
  }

  async getLotName(): Promise<string> {
    await this.cookies.acceptIfPresent();
    return (await this.lotName.innerText()).trim();
  }

  async getFavoritesCounter(): Promise<string> {
    await this.cookies.acceptIfPresent();

    // Favorite chip: <button ... data-sentry-element="FavoriteChipNoSSR"><span class="FavoriteChip_count__...">30</span></button>
    const chipCount = this.page
      .locator('button[data-sentry-element="FavoriteChipNoSSR"] span[class*="FavoriteChip_count"]')
      .first();

    if (await chipCount.isVisible().catch(() => false)) {
      return (await chipCount.innerText()).trim();
    }

    // Fallbacks if markup changes.
    const candidates: Locator[] = [
      this.page.locator('button[title*="favourite" i] span[class*="FavoriteChip_count"]'),
      this.page.locator('button[title*="favorite" i] span[class*="FavoriteChip_count"]'),
      this.page.locator('button[title*="favourite" i], button[title*="favorite" i]'),
    ];

    const text = await firstNonEmptyText(candidates);
    return text || 'N/A';
  }

  async getCurrentBid(): Promise<string> {
    await this.cookies.acceptIfPresent();

    const candidates: Locator[] = [
      // Primary: "Current bid" amount inside LotBidStatusSection.
      this.page.locator(
        'div.LotBidStatusSection_box__IGgoA [data-sentry-component="Amount"], ' +
          'div[class*="LotBidStatusSection_bid-amount"]'
      ),

    ];

    const text = await firstNonEmptyText(candidates);
    return text || 'N/A';
  }
}

