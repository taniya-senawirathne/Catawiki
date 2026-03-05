import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { LotPage } from '../pages/LotPage';
import { SearchResultsPage } from '../pages/SearchResultsPage';

test.afterEach(async ({ page }) => {
  await page.context().close();
});

test('Home page navigation tabs navigate to correct pages', async ({ page }) => {
  const home = new HomePage(page);

  await test.step('Open home page', async () => {
    await home.goto();
  });

  const tabCount = await test.step('Read navigation tab list', async () => {
    const count = await home.navTabs.count();
    console.log('tabCount', count);
    expect(count).toBeGreaterThan(0);
    return count;
  });

  for (let i = 0; i < Math.min(tabCount, 5); i++) {
    const tab = home.navTabs.nth(i);
    const label = (await tab.innerText()).trim();

    await test.step(`Click nav tab "${label || i}" and verify navigation`, async () => {
      const beforeUrl = page.url();
      await tab.click();
      await expect(page).not.toHaveURL(beforeUrl);
    });

    await test.step('Return to home page via logo', async () => {
      await home.goBackToHomebyLogo();
    });
  }
});

test('Click homepage Categories button and verify categories dialog', async ({ page }) => {
  const home = new HomePage(page);
  
  await home.goto();

  await test.step('Open categories dialog from header', async () => {
    const dialog = await home.openCategoriesDialog();
    await expect(dialog).toBeVisible();
  });

  await test.step('Verify categories available in the dialog', async () => {
    const categories = await home.getCategoriesListFromDialog();
    console.log('categories', categories);  
    expect(categories).toContain('Archaeology & Natural History');
    expect(categories).toContain('Art');
    expect(categories).toContain('Asian & Tribal Art');
    expect(categories).toContain('Books & Historical Memorabilia');
    expect(categories).toContain('Classic Cars, Motorcycles & Automobilia');
    expect(categories).toContain('Coins & Stamps');
    expect(categories).toContain('Comics & Animation');
    expect(categories).toContain('Fashion');
    expect(categories).toContain('Interiors & Decorations');
    expect(categories).toContain('Jewellery & Precious Stones');
    expect(categories).toContain('Music, Movies & Cameras');
    expect(categories).toContain('Sports');
    expect(categories).toContain('Toys & Models');
    expect(categories).toContain('Trading Cards');
    expect(categories).toContain('Watches, Pens & Lighters');
    expect(categories).toContain('Wine, Whisky & Spirits');
  });
});

test('Categories button -> select category -> verify navigation', async ({ page }) => {
  const home = new HomePage(page);

  await home.goto();

  const targetCategory = 'Art'; // adjust to any visible category name

  await test.step(`Open categories dialog and select "${targetCategory}"`, async () => {
    await home.clickCategoryByName(targetCategory);
  });

  await test.step('Verify we navigated to a category page', async () => {
    await expect(page).toHaveURL(/catawiki\.com\/en\/c\/85-art\/?$/i);
  });
});

test('Verify bidding requires login (guest user)', async ({ page }) => {
  const home = new HomePage(page);
  const results = new SearchResultsPage(page);
  const lot = new LotPage(page);

  await test.step('Open https://www.catawiki.com/en/', async () => {
    await home.goto();
  });

  await test.step('Search for "train" using top search field', async () => {
    await home.search('train');
  });

  await test.step('Verify search results page is opened', async () => {
    await results.expectOpened();
  });

  await test.step('Click on the 2nd lot in search results', async () => {
    await results.openSecondLot();
  });

  await test.step("Verify lot's page is opened", async () => {
    await lot.expectOpened();
  });

 
  await test.step('Click bid button and verify login requirement', async () => {
    const bidButton = page
      .getByRole('button', { name: /place bid|bid now|place your bid/i })
      .or(page.locator('button:has-text("Place bid"), button:has-text("Bid now")'))
      .first();

    await expect(bidButton).toBeVisible({ timeout: 15000 });
    await bidButton.click();

    // Expect sign-in modal or redirect to login page.
    const loginHeading = page
      .getByRole('heading', { name: /sign in|log in|login/i })
      .or(page.getByText(/sign in to bid|log in to bid/i))
      .first();

    await expect(loginHeading).toBeVisible({ timeout: 15000 });
  });
});

