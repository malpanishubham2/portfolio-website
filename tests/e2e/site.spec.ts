import { test, expect } from '@playwright/test';

test('1 loads, no console errors or CSP violations', async ({ page }) => {
  const errs: string[] = [];
  page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  page.on('pageerror', e => errs.push(String(e)));
  await page.addInitScript(() => {
    (window as any).__csp = [];
    document.addEventListener('securitypolicyviolation', e => (window as any).__csp.push(e.violatedDirective + ' ' + e.blockedURI));
  });
  await page.goto('/', { waitUntil: 'load' });
  await expect(page).toHaveTitle(/Shubham Malpani/);
  expect(await page.evaluate(() => (window as any).__csp)).toEqual([]);
  expect(errs).toEqual([]);
});

test('2 security headers', async ({ request }) => {
  const h = (await request.get('/')).headers();
  expect(h['content-security-policy']).toBeTruthy();
  expect(h['x-frame-options'].toUpperCase()).toBe('DENY');
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['referrer-policy']).toBeTruthy();
});

test('3 project tabs', async ({ page }) => {
  await page.goto('/');
  const t1 = page.locator('#tab-01'), t2 = page.locator('#tab-02');
  const p1 = page.locator('#proj-01'), p2 = page.locator('#proj-02');
  await expect(p2).toHaveAttribute('inert', '');
  await t2.click();
  await expect(t2).toHaveAttribute('aria-selected', 'true');
  await expect(t1).toHaveAttribute('aria-selected', 'false');
  await expect(p1).toHaveAttribute('inert', '');
  await expect(p2).not.toHaveAttribute('inert', '');
  await expect(t2).toHaveAttribute('tabindex', '0');
  await expect(t1).toHaveAttribute('tabindex', '-1');
  await t1.click(); await t1.focus();
  await page.keyboard.press('ArrowRight');
  await expect(t2).toBeFocused();
  await expect(t2).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(t1).toBeFocused();
  await expect(t1).toHaveAttribute('aria-selected', 'true');
  await page.goto('about:blank');
  await page.goto('/#proj-02');
  await expect(page.locator('#tab-02')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#proj-02')).not.toHaveAttribute('inert', '');
});

test('4 more-card modal', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.more-card').first();
  await card.scrollIntoViewIfNeeded();
  await card.focus();
  await page.keyboard.press('Enter');
  const dlg = page.locator('.more-modal[role=dialog]');
  await expect(dlg).toBeVisible();
  await expect(dlg).toHaveAttribute('aria-modal', 'true');
  await expect(page.locator('#mmNum')).not.toBeEmpty();
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(card).toBeFocused();
});

test('5 command palette', async ({ page, isMobile }) => {
  test.skip(isMobile, 'needs a keyboard "/" shortcut');
  await page.goto('/');
  await page.locator('body').press('/');
  await expect(page.locator('#cmdkOverlay')).toBeVisible();
  await expect(page.locator('#cmdkResults button').first()).toBeVisible();
  await page.locator('#cmdkResults button', { hasText: 'Which teams are below target?' }).click();
  await expect(page.locator('#tab-02')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#proj-02')).not.toHaveAttribute('inert', '');
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('#proj-02'))).toBe(true);
});

test('6 timeline accordion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toContainText('Provoke Solutions');
  const tg = page.locator('.tl-toggle').first();
  const panel = page.locator('#' + (await tg.getAttribute('aria-controls')));
  await tg.scrollIntoViewIfNeeded();
  await tg.click();
  await expect(tg).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toHaveClass(/open/);
  await tg.click();
  await expect(tg).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).not.toHaveClass(/open/);
});

// Facts are duplicated by hand across the page, JSON-LD and llms.txt. Update CURRENT when the role changes.
const CURRENT = { title: 'Senior Data Engineering Lead', org: 'Provoke Solutions' };

test('10 current role is consistent everywhere', async ({ page, request }) => {
  await page.goto('/');
  for (const where of ['.hero .role-line', '.timeline', '.contact']) {
    const text = (await page.locator(where).textContent()) || ''; // textContent: CSS uppercases the hero line
    expect(text, where).toContain(CURRENT.title);
    expect(text, where).toContain(CURRENT.org);
  }
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() || '{}');
  const person = ld['@graph'].find((n: { '@type': string }) => n['@type'] === 'Person');
  expect(person.worksFor.name).toBe(CURRENT.org);
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain(CURRENT.title);
  expect(llms).toContain(CURRENT.org);
  // Quietly open: no "Open to <roles>" job-search line on the page or in llms.txt.
  expect(await page.locator('body').innerText()).not.toMatch(/\bopen to\b/i);
  expect(llms).not.toMatch(/\bopen to\b/i);
});

test('7 links', async ({ page, request }) => {
  const pdf = await request.get('/resume.pdf');
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  for (const p of ['/robots.txt', '/sitemap.xml', '/llms.txt']) expect((await request.get(p)).status(), p).toBe(200);
  await page.goto('/');
  for (const h of ['linkedin.com', 'github.com']) {
    const rels = await page.locator(`a[href*="${h}"]`).evaluateAll(a => a.map(x => x.getAttribute('rel') || ''));
    expect(rels.length).toBeGreaterThan(0);
    for (const r of rels) expect(r).toContain('noopener');
  }
});

test('8 no horizontal overflow, hero name visible', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.locator('.hero h1')).toBeVisible();
  const [sw, iw] = await page.evaluate(() => [document.scrollingElement!.scrollWidth, innerWidth]);
  expect(sw).toBeLessThanOrEqual(iw);
});

test.describe('9 reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('loads and tabs work', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hero h1')).toBeVisible();
    await page.locator('#tab-02').click();
    await expect(page.locator('#tab-02')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#proj-02')).not.toHaveAttribute('inert', '');
  });
});
