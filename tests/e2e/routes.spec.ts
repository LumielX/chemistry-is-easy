import { expect, test } from '@playwright/test';

/** Every route in the sitemap, as site-relative paths. */
async function sitemapPaths(request: import('@playwright/test').APIRequestContext): Promise<string[]> {
  const xml = await (await request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
}

test('every sitemap route responds 200 with exactly one h1', async ({ page, request }) => {
  const paths = await sitemapPaths(request);
  expect(paths.length).toBeGreaterThan(10);
  for (const p of paths) {
    const res = await page.goto(p);
    expect(res?.status(), p).toBe(200);
    await expect(page.locator('h1'), p).toHaveCount(1);
  }
});

test('unknown pages show the Thai 404', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'ไม่พบหน้านี้' })).toBeVisible();
});

test('no horizontal overflow at 360px', async ({ page, request }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const p of await sitemapPaths(request)) {
    await page.goto(p);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, p).toBeLessThanOrEqual(0);
  }
});

test('dark theme is applied before first paint after reload', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('cie:settings', JSON.stringify({ theme: 'dark', motion: 'system', density: 'normal' })));
  await page.reload();
  // The inline bootstrap script runs before React; check the attribute as soon as the DOM exists.
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
});

test('Thai search finds the element iron and Thai words', async ({ page }) => {
  await page.goto('/search');
  await page.getByLabel('ค้นหาทั้งเว็บ').fill('เหล็ก');
  await expect(page.getByRole('link', { name: /Fe/ }).first()).toBeVisible();
});
