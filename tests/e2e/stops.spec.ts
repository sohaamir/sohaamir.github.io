import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://www.openstreetmap.org/**', (r) => r.fulfill({ contentType: 'text/html', body: 'map' })); // no need for the real one
});

test('stops are grouped by country, each with its name, place and score', async ({ page }) => {
  for (const [slug, icon] of [['ice-cream', '🍦'], ['ping-pong', '🏓']]) {
    await page.goto(`/miscellaneous/${slug}/`);
    const us = page.locator('.country', { has: page.getByRole('heading', { name: /United States/ }) });
    await expect(us.locator('.place').first()).toContainText('California, USA');
    const n = await page.locator('.stop').count();
    expect(n).toBeGreaterThan(10);
    await expect(page.locator('.stop .spot')).toHaveCount(n);
    await expect(page.locator('.stop .score', { hasText: icon })).toHaveCount(n);
  }
});

test('a stop opens its photos beside its details and a map', async ({ page }) => {
  await page.goto('/miscellaneous/ping-pong/');
  await expect(page.locator('iframe')).toHaveCount(0); // nothing from the map's site until a stop is opened
  await page.getByRole('button', { name: /Badeinsel/ }).click();
  const box = page.getByRole('dialog');
  await expect(box).toContainText('Hallstatt, Austria');
  await expect(box).toContainText('11 August 2024');
  await expect(box.getByRole('img', { name: '5 out of 5' })).toBeVisible();
  await expect(box.locator('iframe')).toHaveAttribute('src', /marker=47\.553%2C13\.651/);
  await expect(box.getByRole('link', { name: /Google Maps/ })).toHaveAttribute('href', /query=47\.553%2C13\.651/);
  const img = box.locator('.photos img');
  await expect(img).toHaveAttribute('src', /hallstatt-lake-1/);
  await box.getByRole('button', { name: 'Next photo' }).click();
  await expect(img).toHaveAttribute('src', /hallstatt-lake-2/);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(img).toHaveAttribute('src', /hallstatt-lake-3/);
  await expect(box.locator('.count')).toHaveText('3 / 3');
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page).toHaveURL(/\/ping-pong\/$/);
});

test('a stop with one photo has no arrows, and the window fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/miscellaneous/ice-cream/');
  await page.getByRole('button', { name: /Savoia/ }).click();
  const box = page.getByRole('dialog');
  await expect(box.locator('.photos img')).toBeVisible();
  await expect(box.getByRole('link', { name: 'savoiapasticceria.it' })).toHaveAttribute('href', 'https://www.savoiapasticceria.it/');
  await expect(box.getByRole('button', { name: 'Next photo' })).toBeHidden();
  const { x, width } = (await box.boundingBox())!;
  expect(x).toBeGreaterThanOrEqual(0);
  expect(x + width).toBeLessThanOrEqual(390);
  await box.locator('iframe').scrollIntoViewIfNeeded();
  await expect(box.locator('iframe')).toBeInViewport();
});
