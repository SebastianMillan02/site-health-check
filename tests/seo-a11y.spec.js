const { test, expect } = require('@playwright/test');

// SEO and accessibility basics. These don't break a site, but they hurt search ranking and people using screen readers, so they're worth catching.

test.beforeEach(async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
});

test('page has a title', async ({ page }) => {
  const title = await page.title();
  expect(title.trim().length, 'title should not be empty').toBeGreaterThan(0);
});

test('meta description exists and has a good length', async ({ page }) => {
  const description = await page
    .locator('meta[name="description"]')
    .getAttribute('content');

  expect(description, 'meta description is missing').toBeTruthy();
  
  expect(description.length).toBeGreaterThanOrEqual(50);
  expect(description.length).toBeLessThanOrEqual(160);
});

test('html tag declares a language', async ({ page }) => {
  const lang = await page.locator('html').getAttribute('lang');
  expect(lang, 'missing lang attribute on <html>').toBeTruthy();
});

test('page has exactly one main heading (h1)', async ({ page }) => {
  await expect(page.locator('h1')).toHaveCount(1);
});

test('images have alt text', async ({ page }) => {
  const missing = await page.locator('img').evaluateAll((imgs) =>
    imgs
      .filter((img) => !img.hasAttribute('alt'))
      .map((img) => img.currentSrc || img.src)
  );

  expect(missing, `Images without alt text:\n${missing.join('\n')}`).toEqual([]);
});
