import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

test('public pages respond and have a page title', async ({ page }) => {
  const routes = [
    '/',
    '/tools/',
    '/tools/image-compressor/',
    '/tools/pdf-merger/',
    '/tools/qr-generator/',
    '/tools/color-palette/',
    '/tools/meta-preview/',
    '/tools/text-counter/',
    '/tools/contrast-checker/',
    '/guides/',
    '/guides/image-formats/',
    '/guides/pdf-privacy/',
    '/guides/page-metadata/',
    '/about/',
    '/privacy/',
    '/terms/',
  ];

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.ok(), `Expected ${route} to load successfully`).toBeTruthy();
    await expect(page.locator('header.site-header')).toBeVisible();
    await expect(page).toHaveTitle(/.+/);
  }
});

test('image compressor accepts a browser-readable image and downloads WebP', async ({ page }) => {
  await page.goto('/tools/image-compressor/');

  const svg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="12" viewBox="0 0 16 12"><rect width="16" height="12" fill="#b96c50"/><circle cx="8" cy="6" r="3" fill="#ffffff"/></svg>',
  );

  await page.locator('input[type="file"]').setInputFiles({
    name: 'minoak-test.svg',
    mimeType: 'image/svg+xml',
    buffer: svg,
  });

  await expect(page.getByText('minoak-test.svg')).toBeVisible();
  await expect(page.getByText('Original dimensions:')).toBeVisible();

  await page.getByRole('button', { name: 'Process image' }).click();
  const downloadLink = page.getByRole('link', { name: 'Download WebP' });
  await expect(downloadLink).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await downloadLink.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('minoak-test-minoak.webp');
});

test('PDF merger combines two local PDFs and downloads the result', async ({ page }) => {
  await page.goto('/tools/pdf-merger/');

  const firstPdf = await PDFDocument.create();
  firstPdf.addPage();
  const secondPdf = await PDFDocument.create();
  secondPdf.addPage();

  await page.locator('input[type="file"]').setInputFiles([
    {
      name: 'first.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await firstPdf.save()),
    },
    {
      name: 'second.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await secondPdf.save()),
    },
  ]);

  await expect(page.getByText('2 documents selected')).toBeVisible();
  await page.getByRole('button', { name: 'Merge PDFs' }).click();
  await expect(page.getByText(/Your merged PDF is ready/)).toBeVisible();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download merged PDF' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('minoak-merged.pdf');
});

test('QR generator creates and downloads a QR image', async ({ page }) => {
  await page.goto('/tools/qr-generator/');

  await page.getByLabel('Content').fill('https://minoak-73d16.web.app/');
  await page.getByRole('button', { name: 'Create QR code' }).click();

  const preview = page.locator('.qr-preview img');
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute('src', /^data:image\/png;base64,/);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PNG' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('minoak-qr-code.png');
});

test('colour palette keeps the last valid palette after invalid HEX input', async ({ page }) => {
  await page.goto('/tools/color-palette/');

  const swatches = page.locator('.swatch');
  await expect(swatches).toHaveCount(5);

  const hexInput = page.getByLabel('Base colour HEX value');
  await hexInput.fill('not-a-colour');
  await page.locator('.workspace-title h2').click();
  await expect(hexInput).toHaveValue('#B96C50');
  await expect(swatches).toHaveCount(5);
});

test('meta preview rejects unsafe URL schemes and renders titles as text', async ({ page }) => {
  await page.goto('/tools/meta-preview/');

  const address = page.getByLabel('Page address');
  await address.fill('javascript:alert(1)');
  await expect(address).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Enter a complete http:// or https:// address to preview the page path.')).toBeVisible();

  await address.fill('https://example.com/articles/tooling');
  await expect(page.locator('.site-url')).toContainText('example.com');
  await expect(page.locator('.site-url')).toContainText('articles › tooling');

  const title = '<img src=x onerror=alert(1)>';
  await page.getByLabel('Page title').fill(title);
  await expect(page.locator('.google-preview .site-title')).toHaveText(title);
  await expect(page.locator('.google-preview img')).toHaveCount(0);
});

test('text counter counts words and transforms text without losing Unicode', async ({ page }) => {
  await page.goto('/tools/text-counter/');

  const editor = page.getByLabel('Your text');
  await editor.fill('Minoak is useful. Built with care. 👋');
  const stats = page.locator('.result-panel .stats-inline');
  await expect(stats).toContainText('7');
  await expect(stats).toContainText('Words');
  await expect(stats).toContainText('Characters');

  await page.getByRole('button', { name: 'UPPERCASE' }).click();
  await expect(editor).toHaveValue('MINOAK IS USEFUL. BUILT WITH CARE. 👋');

  await page.getByRole('button', { name: 'Remove duplicates' }).click();
  await expect(editor).toHaveValue('MINOAK IS USEFUL. BUILT WITH CARE. 👋');
});

test('contrast checker evaluates WCAG levels and swaps colour pairs', async ({ page }) => {
  await page.goto('/tools/contrast-checker/');

  const ratio = page.locator('.contrast-ratio');
  await expect(ratio).toHaveText('13.26:1');

  await page.getByLabel('Text / foreground').fill('#767676');
  await expect(ratio).toHaveText('4.54:1');

  const normalAa = page.locator('.contrast-check-row').filter({ hasText: 'Normal text · AA' });
  const normalAaa = page.locator('.contrast-check-row').filter({ hasText: 'Normal text · AAA' });
  await expect(normalAa.locator('.contrast-status')).toHaveText('Pass');
  await expect(normalAaa.locator('.contrast-status')).toHaveText('Does not pass');

  await page.getByRole('button', { name: 'Swap foreground and background colours' }).click();
  await expect(page.getByLabel('Text / foreground')).toHaveValue('#F5F4EF');
  await expect(page.getByLabel('Background')).toHaveValue('#767676');
  await expect(ratio).toHaveText('4.54:1');
});

test('mobile menu opens, closes with Escape and returns keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const toggle = page.getByRole('button', { name: 'Toggle navigation' });
  const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(mobileNav.getByRole('link', { name: 'Tools' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(mobileNav).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('slash shortcut focuses tool search but does not steal text input', async ({ page }) => {
  await page.goto('/tools/');
  const search = page.locator('#tool-search');
  await page.keyboard.press('/');
  await expect(search).toBeFocused();

  await page.goto('/tools/text-counter/');
  const editor = page.getByLabel('Your text');
  await editor.focus();
  await page.keyboard.type('/');
  await expect(editor).toHaveValue('/');
});
