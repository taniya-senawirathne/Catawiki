## Catawiki Playwright Tests

### Included test cases (`tests/`)

- **`catawiki-train-lot.spec.ts`**
  - Opens home page.
  - Searches for keyword **"train"**.
  - Verifies search results page is opened.
  - Clicks on the **second** lot in results.
  - On the lot page, reads and logs:
    - lot name,
    - favourites counter,
    - current bid amount.
  - Attaches these values to the Playwright HTML report.

- **`catawiki-home-and-bid.spec.ts`**
  - **Home page navigation tabs navigate correctly**
    - Reads the top navigation tab list (This week, For you, Art, …).
    - Clicks the first few tabs and verifies each click changes the URL.
    - Returns to the home page via the logo after each tab.
  - **Categories button – dialog visibility**
    - Clicks the **Categories** button on the home page.
    - Verifies that the categories dialog / overview is visible.
  - **Categories button – navigation via category selection**
    - Opens the categories dialog.
    - Clicks a specific category (e.g. **Art**).
    - Verifies navigation to the corresponding category page.
  - **Bidding requires login (guest user)**
    - Opens home page.
    - Searches for **"train"** and goes to the 2nd lot.
    - Clicks the **bid** button.
    - Verifies that a **login / sign‑in requirement** is shown (heading or message).

> Note: Some tests may fail with **"Access Denied"** if Catawiki blocks automated traffic from your network; run from a normal residential/VPN network where `https://www.catawiki.com/en` is reachable.

### Project structure (high level)

- **`pages/`** – Page Object Model classes
  - `HomePage.ts`: homepage actions (open site, search, nav tabs, categories button, categories list, go back via logo).
  - `SearchResultsPage.ts`: search results assertions and opening the 2nd lot.
  - `LotPage.ts`: lot‑details page (lot name, favourites counter, current bid).
  - `components/CookieConsent.ts`: helper for accepting cookie/consent banner.
- **`tests/`** – Playwright test specs
  - `catawiki-train-lot.spec.ts`
  - `catawiki-home-and-bid.spec.ts`
- **`playwright.config.ts`** – global Playwright configuration (projects, baseURL via `URL` env, HTML reporter, etc.).

### Environment configuration

Create a `.env` file in the project root with at least:

```env
URL=https://www.catawiki.com/en
```

(Optional) If you switch the “bidding requires login” test to use a fixed lot URL instead of search, you can also add:

```env
LOT_URL=https://www.catawiki.com/en/l/<your-lot-id>
```

### How to execute tests (`package.json`)

From the project root (`c:\automatio\catawiki`):

- **Before Run tests (default):**

```bash
npm install
```

- **Run all tests (default):**

```bash
npm test
```

- **Run tests in headed mode (browser visible):**

```bash
npm run test:headless
```

- **Run tests in Playwright UI mode:**

```bash
npm run test:ui
```

Or, using `npx` directly:

```bash
npx playwright test
```

### How to open the HTML report

After a test run completes, open the Playwright report with:

```bash
npx playwright show-report
```

This will launch a browser window showing the report, including:

- step‑by‑step execution (from `test.step`),
- attachments such as the **Lot details** text file with lot name, favourites, and current bid.

