import type { Locator, Page } from '@playwright/test';

export class CookieConsent {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private candidateButtons(): Locator[] {
    // Catawiki may A/B test the cookie banner. Keep this tolerant.
    return [
      this.page.getByRole('button', { name: /accept all/i }),
      this.page.getByRole('button', { name: /accept cookies?/i }),
      this.page.getByRole('button', { name: /^accept$/i }),
      this.page.getByRole('button', { name: /agree/i }),
      this.page.locator('button:has-text("Accept all")'),
      this.page.locator('button:has-text("Accept")'),
    ];
  }

  async acceptIfPresent(): Promise<void> {
    // Wait briefly for banner to appear; if it doesn't, continue.
    await this.page.waitForTimeout(500);

    for (const button of this.candidateButtons()) {
      try {
        if (await button.first().isVisible({ timeout: 500 })) {
          await button.first().click();
          return;
        }
      } catch {
        // ignore and try next candidate
      }
    }
  }
}

