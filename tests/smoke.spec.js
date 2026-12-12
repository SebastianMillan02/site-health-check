const { test, expect } = require('@playwright/test');

test('home page loads successfully and quickly', async ({ page }) => {
  const start = Date.now();
  const response = await page.goto('/', { waitUntil: 'load' });
  const loadTime = Date.now() - start;

  expect(response, 'the server should answer').not.toBeNull();
  expect(response.status(), 'status code should not be an error').toBeLessThan(400);
  expect(loadTime, 'page should load in under 5 seconds').toBeLessThan(5_000);
});

test('home page has no JavaScript errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/', { waitUntil: 'load' });

  expect(errors, `JavaScript errors found:\n${errors.join('\n')}`).toEqual([]);
});

test('internal links are not broken', async ({ page, request, baseURL }) => {
  await page.goto('/');
  const origin = new URL(baseURL).origin;

  // Collect every unique link that points to this same site.
  const hrefs = await page.locator('a[href]').evaluateAll((links) =>
    links.map((a) => a.href)
  );
  const internal = [...new Set(
    hrefs
      .filter((href) => href.startsWith(origin))
      .map((href) => href.split('#')[0])
  )].slice(0, 30);

  const broken = [];
  for (const url of internal) {
    const res = await request.get(url);
    if (res.status() >= 400) broken.push(`${res.status()}  ${url}`);
  }

  expect(broken, `Broken links:\n${broken.join('\n')}`).toEqual([]);
});

test('page fits the screen without horizontal scrolling', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );

  expect(overflow, 'content is wider than the screen').toBeLessThanOrEqual(1);
});
