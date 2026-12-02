import { expect, test } from '@playwright/test';

test.describe('measurement-lab with keyboard and screen reader', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/simulator/measurement-lab');
    await expect(page.getByRole('region', { name: /เครื่องจำลอง: ห้องแล็บการวัด/ }).or(page.locator('section[aria-label^="เครื่องจำลอง"]'))).toBeVisible();
  });

  test('every control is reachable with Tab', async ({ page }) => {
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const name = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el) return '';
        const label = el.getAttribute('aria-label') ?? (el as HTMLInputElement).labels?.[0]?.textContent ?? el.textContent ?? '';
        return `${el.tagName}:${label.trim().slice(0, 40)}`;
      });
      seen.add(name);
    }
    const all = [...seen].join(' | ');
    expect(all).toContain('ค่าที่อ่านได้');
    expect(all).toMatch(/ตรวจคำตอบ/);
    expect(all).toMatch(/อ่านค่า/);
  });

  test('changing the instrument with the keyboard updates the live summary', async ({ page }) => {
    const live = page.locator('section[aria-label^="เครื่องจำลอง"] [aria-live="polite"]').first();
    await expect(live).toContainText('บิวเรต 50 mL');
    await page.getByRole('radio', { name: 'กระบอกตวง 10 mL' }).focus();
    await page.keyboard.press('Space');
    await expect(live).toContainText('กระบอกตวง 10 mL', { timeout: 2000 });
  });

  test('checking a reading announces the result', async ({ page }) => {
    await page.getByLabel(/ค่าที่อ่านได้/).fill('23.47');
    await page.keyboard.press('Enter');
    const live = page.locator('section[aria-label^="เครื่องจำลอง"] [aria-live="polite"]').first();
    await expect(live).toContainText('ถูกต้อง', { timeout: 2000 });
  });

  test('pictures that carry meaning have accessible names', async ({ page }) => {
    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll('svg[role="img"], [role="img"], canvas')].filter((el) => {
        const named = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.querySelector('title');
        return !named;
      }).length,
    );
    expect(unnamed).toBe(0);
  });
});

test('a perfect chapter 1 quiz shows 100% on the progress page', async ({ page }) => {
  await page.goto('/quiz/m4-lab-safety');
  const answers: Record<string, string | string[]> = {
    1: 'เติมกรดเข้มข้นลงในน้ำช้า ๆ',
    2: 'ผิด',
    3: ['สวมแว่นตานิรภัยกันสารเคมีกระเด็น', 'ใส่เสื้อคลุมแขนยาว', 'สวมรองเท้าหุ้มเท้า'],
    4: 'ความเป็นพิษเฉียบพลันระดับร้ายแรงหรือเป็นพิษ',
    5: 'ล้างตาที่ที่ล้างตาทันที โดยถ่างเปลือกตา ล้างต่อเนื่องอย่างน้อย 15 นาที',
    6: 'ผิด',
    7: 'ปิเปตต์แบบปริมาตร 25 mL',
    9: '2.5',
    10: '0.250 L',
  };
  const cards = page.locator('fieldset').filter({ has: page.locator('legend', { hasText: /^ข้อ \d+$/ }) });
  for (const [n, a] of Object.entries(answers)) {
    const card = cards.nth(Number(n) - 1);
    for (const label of Array.isArray(a) ? a : [a]) await card.getByLabel(label, { exact: true }).check();
  }
  await cards.nth(7).getByRole('textbox').fill('4');
  await cards.nth(10).getByRole('textbox').nth(0).fill('2');
  await cards.nth(10).getByRole('textbox').nth(1).fill('2.0');
  await page.getByRole('button', { name: 'ส่งคำตอบและดูผล' }).click();
  await expect(page.getByRole('status')).toContainText('100%');

  await page.goto('/progress');
  await expect(page.getByText('คะแนนดีที่สุด 100%')).toBeVisible();
});
