import { expect, type Page, test } from '@playwright/test';
import { senProfile } from '../unit/helpers/brand';
import { fulfilRead, streamBody } from './helpers/brand-stream';
import { fulfilImages } from './helpers/images';
import { pickLanguage } from './helpers/language';
import { postsBody } from './helpers/posts-stream';
import { tile, tiles } from './helpers/suggestions';

// The special offer (docs/specs/posts/special-offer), at the phone viewport,
// with every route mocked. Test passphrase from playwright.config.ts; not a
// secret.
const SEN = 'test-lotus-river-sen';

test.use({ locale: 'en-US' });

async function savedBrand(page: Page) {
  await fulfilRead(page, [streamBody(senProfile())]);
  await page.goto('/enter');
  await page.locator('#passphrase').fill(SEN);
  await page.locator('button[type=submit]:not([name=locale])').click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('tablist')).toBeVisible();
  await page.getByRole('tab', { name: 'Create Posts' }).click();
}

const scrollWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);

test('an offer set in the sheet goes with the plan, and its two posts show the badge', async ({
  page,
}) => {
  await savedBrand(page);
  await page.getByRole('button', { name: '+ Special offer' }).click();
  const sheet = page.getByRole('dialog', { name: 'Special offer' });
  await sheet.getByRole('checkbox', { name: 'Vietnamese Traditional Massage' }).check();
  await sheet.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('button', { name: /^10% off · 1 treatment · until / })).toBeVisible();
  // The line spans the screen as before the Christmas button came beside it
  // (docs/specs/posts/christmas-offer, the final review): as wide as "Make 2
  // suggestions", its ✕ at the right edge.
  const line = page
    .getByRole('button', { name: /^10% off · 1 treatment · until / })
    .locator('xpath=..');
  const lineBox = await line.boundingBox();
  const makeBox = await page.getByRole('button', { name: 'Make 2 suggestions' }).boundingBox();
  expect(Math.abs((lineBox?.width ?? 0) - (makeBox?.width ?? 1))).toBeLessThanOrEqual(1);

  let sent: { offer?: { percent: number; until: string; lastDay: string } } = {};
  await page.route('**/api/posts/plan', async (route) => {
    sent = route.request().postDataJSON();
    const offer = sent.offer;
    await route.fulfill({
      status: 200,
      contentType: 'application/x-ndjson',
      body: postsBody(senProfile(), { offer: offer as never }),
    });
  });
  await fulfilImages(page, {});
  await page.getByRole('button', { name: 'Make 2 suggestions' }).click();
  await expect(tiles(page)).toHaveCount(2);
  expect(sent.offer?.percent).toBe(10);
  await expect(page.getByTestId('attempt-grid').getByText('10% off')).toHaveCount(2);
  // The two offer posts are the two with images (docs/specs/posts/two-images).
  for (const n of [1, 2]) {
    await expect(tile(page, n).getByText('10% off')).toBeVisible();
    await expect(tile(page, n).locator('img')).toHaveCount(1);
  }
  await expect(page.getByTestId('attempt-grid').locator('img')).toHaveCount(2);
});

test('no sideways scroll at 320px in vi with the sheet open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await savedBrand(page);
  await pickLanguage(page, 'Tiếng Việt');
  await page.getByRole('button', { name: '+ Ưu đãi đặc biệt' }).click();
  await expect(page.getByRole('dialog', { name: 'Ưu đãi đặc biệt' })).toBeVisible();
  expect(await scrollWidth(page)).toBeLessThanOrEqual(320);
});

// docs/specs/posts/christmas-code, "The last day": the Christmas sheet with its
// day picker and its code, on the narrowest phone, in Vietnamese. The clock
// is set inside the season, so the test holds all year.
test('the Christmas sheet at 320px in vi: a day to pick, the code, no sideways scroll', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-12-12T10:00:00+07:00') });
  await page.setViewportSize({ width: 320, height: 640 });
  await savedBrand(page);
  await pickLanguage(page, 'Tiếng Việt');
  await page.getByRole('button', { name: '🎄 Ưu đãi Giáng sinh' }).click();
  const sheet = page.getByRole('dialog', { name: 'Ưu đãi Giáng sinh' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText(/mã XMAS-1212$/)).toBeVisible();
  await sheet.getByRole('button', { name: 'Chọn ngày' }).click();
  const day = sheet.getByLabel('Chọn ngày');
  await expect(day).toHaveAttribute('type', 'date');
  await expect(day).toHaveAttribute('max', '2027-01-07');
  await day.fill('2026-12-24');
  await expect(sheet.getByText(/mã XMAS-1224$/)).toBeVisible();
  expect(await scrollWidth(page)).toBeLessThanOrEqual(320);
});
