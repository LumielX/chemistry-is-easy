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

// M3 overall audit (PLAN §10): no horizontal scroll at 768 and 1280, and WCAG 1.4.10 reflow at 320 CSS px.
for (const width of [320, 768, 1280]) {
  test(`no horizontal overflow at ${width}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const p of await sitemapPaths(request)) {
      await page.goto(p);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, p).toBeLessThanOrEqual(0);
    }
  });
}

test('every control target is at least 24 × 24 CSS px (WCAG 2.5.8), except links inside text', async ({ page, request }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 360, height: 780 });
  const small: string[] = [];
  for (const p of await sitemapPaths(request)) {
    await page.goto(p);
    const found = await page.evaluate(() => {
      const out: string[] = [];
      const els = document.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, summary, [role="button"]');
      for (const el of els) {
        if (!el.checkVisibility() || (el as HTMLButtonElement).disabled) continue;
        // Visually hidden radios and checkboxes are clicked through their label.
        let target: HTMLElement = el;
        if (el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox')) {
          const r = el.getBoundingClientRect();
          if (r.width <= 2 || r.height <= 2) target = (el.labels?.[0] as HTMLElement | undefined) ?? el;
          else if (el.labels?.[0]) target = el.labels[0];
        }
        // Inline exception: a link inside running text.
        if (el.tagName === 'A' && el.closest('p, li, td, figcaption, dd') && !el.closest('nav')) continue;
        const r = target.getBoundingClientRect();
        if (r.width < 24 || r.height < 24) out.push(`${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
      }
      return out;
    });
    for (const f of found) small.push(`${p}: ${f}`);
  }
  expect(small).toEqual([]);
});

test('with reduced motion, animated simulators show a still picture', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['collision-model', 'gas-laws']) {
    await page.goto(`/simulator/${id}`);
    const canvas = page.locator('section[aria-label^="เครื่องจำลอง"] canvas').first();
    await expect(canvas).toBeVisible();
    await page.waitForTimeout(400);
    const a = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await page.waitForTimeout(600);
    const b = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    expect(a === b, id).toBe(true);
  }
});

// M5: Lighthouse on the live site found CLS 0.137 on /simulator/collision-model (desktop): the content
// below jumped when the simulator chunk replaced its short skeleton. Every simulator page must stay < 0.1.
test('simulator pages do not shift while the simulator loads (CLS < 0.1)', async ({ page, request }) => {
  test.setTimeout(240_000);
  const paths = (await sitemapPaths(request)).filter((p) => p.startsWith('/simulator/'));
  const worst: string[] = [];
  // Registered once: it runs on every navigation, so each page starts again from 0.
  await page.addInitScript(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { const s = e as unknown as { value: number; hadRecentInput: boolean }; if (!s.hadRecentInput) (window as unknown as { __cls: number }).__cls += s.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  for (const [w, h] of [[1350, 940], [412, 823]] as const) {
    await page.setViewportSize({ width: w, height: h });
    for (const p of paths) {
      await page.goto(p, { waitUntil: 'networkidle' });
      await page.waitForTimeout(500);
      const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
      if (cls >= 0.1) worst.push(`${w}px ${p} ${cls.toFixed(3)}`);
    }
  }
  expect(worst).toEqual([]);
});
