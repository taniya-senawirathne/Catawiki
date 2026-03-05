import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { LotPage } from '../pages/LotPage';

test.afterEach(async ({ page }) => {
  // Close the whole context (and its window) after each test run.
  await page.context().close();
});

test('Catawiki: search train and open 2nd lot', async ({ page }) => {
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

  const { lotName, favoritesCounter, currentBid } = await test.step(
    "Read lot name, favorites counter, and current bid; attach to report",
    async () => {
      const lotName = await lot.getLotName();
      const favoritesCounter = await lot.getFavoritesCounter();
      const currentBid = await lot.getCurrentBid();

      console.log('Lot name:', lotName);
      console.log('Favorites:', favoritesCounter);
      console.log('Current bid:', currentBid);

      await test.info().attach('Lot details', {
        body: `Lot name: ${lotName}\nFavorites: ${favoritesCounter}\nCurrent bid: ${currentBid}`,
        contentType: 'text/plain',
      });

      return { lotName, favoritesCounter, currentBid };
    }
  );

  // Minimal sanity assertions (keeps test meaningful even if UI changes).
  expect(lotName).not.toEqual('');
});

