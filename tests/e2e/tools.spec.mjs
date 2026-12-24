import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

const svgFixture = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="24" viewBox="0 0 32 24"><rect width="32" height="24" fill="#b96c50"/><circle cx="16" cy="12" r="6" fill="#ffffff"/></svg>',
);

test('all public pages respond and have a page title', async ({ page }) => {
  const routes = [
    '/', '/tools/',
    '/tools/image-compressor/', '/tools/pdf-merger/', '/tools/qr-generator/',
    '/tools/color-palette/', '/tools/meta-preview/', '/tools/text-counter/',
    '/tools/contrast-checker/', '/tools/pdf-splitter/', '/tools/image-cropper/',
    '/tools/text-diff/', '/tools/favicon-generator/', '/tools/qr-templates/',
    '/tools/json-formatter/', '/guides/', '/guides/image-formats/',
    '/guides/pdf-privacy/', '/guides/page-metadata/', '/guides/qr-codes/',
    '/guides/offline-tools/', '/about/', '/privacy/', '/terms/',
  ];

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.ok(), 'Expected ' + route + ' to load successfully').toBeTruthy();
    await expect(page.locator('header.site-header')).toBeVisible();
    await expect(page).toHaveTitle(/.+/);
  }
});

test('image compressor batch-processes a browser-readable image and downloads WebP', async ({ page }) => {
  await page.goto('/tools/image-compressor/');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'minoak-test.svg',
    mimeType: 'image/svg+xml',
    buffer: svgFixture,
  });
  await expect(page.locator('.image-batch-row')).toContainText('minoak-test.svg');
  await page.getByRole('button', { name: 'Process 1 image' }).click();
  const result = page.locator('.image-result-row');
  await expect(result).toContainText('32 × 24 px');
  const downloadLink = result.locator('a[download]');
  await expect(downloadLink).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await downloadLink.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('minoak-test-minoak.webp');
});

test('PDF merger combines, reorders and rotates individual pages', async ({ page }) => {
  await page.goto('/tools/pdf-merger/');
  const firstPdf = await PDFDocument.create();
  firstPdf.addPage();
  const secondPdf = await PDFDocument.create();
  secondPdf.addPage();

  await page.locator('input[type="file"]').setInputFiles([
    { name: 'first.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await firstPdf.save()) },
    { name: 'second.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await secondPdf.save()) },
  ]);
  await expect(page.getByText('2 documents · 2 pages')).toBeVisible();
  await page.getByRole('button', { name: 'Move page 2 up' }).click();
  await page.getByRole('button', { name: 'Rotate page 1' }).click();
  await expect(page.getByText('Page 1 · rotated 90°')).toBeVisible();
  await page.getByRole('button', { name: 'Merge PDF pages' }).click();
  await expect(page.getByText('Merged document created with 2 pages.')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download merged PDF' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('minoak-merged.pdf');
});

test('PDF splitter creates separate files for page groups', async ({ page }) => {
  await page.goto('/tools/pdf-splitter/');
  const source = await PDFDocument.create();
  source.addPage();
  source.addPage();
  source.addPage();
  await page.locator('input[type="file"]').setInputFiles({
    name: 'split-test.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await source.save()),
  });
  await expect(page.getByText('3 pages are ready to split.')).toBeVisible();
  await page.locator('#pdf-page-groups').fill('1-2; 3');
  await page.getByRole('button', { name: 'Split PDF' }).click();
  const first = page.locator('a[download="split-test-01.pdf"]');
  const second = page.locator('a[download="split-test-02.pdf"]');
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await first.click();
  expect((await downloadPromise).suggestedFilename()).toBe('split-test-01.pdf');
});

test('image cropper makes a downloadable crop', async ({ page }) => {
  await page.goto('/tools/image-cropper/');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'minoak-test.svg',
    mimeType: 'image/svg+xml',
    buffer: svgFixture,
  });
  await expect(page.getByText('Original dimensions: 32 × 24 px.')).toBeVisible();
  await page.getByRole('button', { name: 'Square 1:1' }).click();
  await page.getByRole('button', { name: 'Create crop' }).click();
  const downloadLink = page.locator('a[download="minoak-test-crop.png"]');
  await expect(downloadLink).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await downloadLink.click();
  expect((await downloadPromise).suggestedFilename()).toBe('minoak-test-crop.png');
});

test('QR generator creates PNG and SVG downloads', async ({ page }) => {
  await page.goto('/tools/qr-generator/');
  await page.getByLabel('Content').fill('https://minoak-73d16.web.app/');
  await page.getByRole('button', { name: 'Create QR code' }).click();
  const preview = page.locator('.qr-preview img');
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute('src', /^data:image\/png;base64,/);
  await expect(page.locator('a[download="minoak-qr-code.svg"]')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PNG' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('minoak-qr-code.png');
});

test('QR templates generate a valid Wi-Fi QR image', async ({ page }) => {
  await page.goto('/tools/qr-templates/');
  await page.getByLabel('Network name (SSID)').fill('Studio WiFi');
  await page.getByLabel('Password').fill('network-pass-123');
  await page.getByRole('button', { name: 'Generate template QR' }).click();
  await expect(page.locator('.qr-preview img')).toBeVisible();
  await expect(page.locator('a[download="minoak-template-qr.svg"]')).toBeVisible();
});

test('colour palette exports CSS and JSON while keeping the last valid colour', async ({ page }) => {
  await page.goto('/tools/color-palette/');
  const swatches = page.locator('.swatch');
  await expect(swatches).toHaveCount(5);
  await expect(page.getByRole('link', { name: /Download CSS/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Download JSON/ })).toBeVisible();
  const hexInput = page.getByLabel('Base colour HEX value');
  await hexInput.fill('not-a-colour');
  await page.locator('.workspace-title h2').click();
  await expect(hexInput).toHaveValue('#B96C50');
  await expect(swatches).toHaveCount(5);
});

test('meta preview rejects unsafe URL schemes and renders social previews safely', async ({ page }) => {
  await page.goto('/tools/meta-preview/');
  const address = page.getByLabel('Page address');
  await address.fill('javascript:alert(1)');
  await expect(address).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Enter a complete http:// or https:// address.')).toBeVisible();

  await address.fill('https://example.com/articles/tooling');
  await expect(page.locator('.site-url')).toContainText('example.com');
  await expect(page.locator('.site-url')).toContainText('articles › tooling');
  const title = '<img src=x onerror=alert(1)>';
  await page.getByLabel('Page title').fill(title);
  await expect(page.locator('.google-preview .site-title')).toHaveText(title);
  await expect(page.locator('.google-preview img')).toHaveCount(0);
  await expect(page.locator('.social-preview-copy strong')).toHaveText(title);
});

test('text counter counts words, estimates readability and transforms Unicode text', async ({ page }) => {
  await page.goto('/tools/text-counter/');
  const editor = page.getByLabel('Your text');
  await editor.fill('Minoak is useful. Built with care. 👋');
  const stats = page.locator('.result-panel [aria-live="polite"]');
  await expect(stats).toContainText('7');
  await expect(stats).toContainText('Words');
  await expect(stats).toContainText('Characters');
  await expect(page.locator('.readability-panel')).toContainText('Readability estimate');
  await page.getByRole('button', { name: 'UPPERCASE' }).click();
  await expect(editor).toHaveValue('MINOAK IS USEFUL. BUILT WITH CARE. 👋');
  await page.getByRole('button', { name: 'Remove duplicates' }).click();
  await expect(editor).toHaveValue('MINOAK IS USEFUL. BUILT WITH CARE. 👋');
});

test('text diff highlights additions and removals', async ({ page }) => {
  await page.goto('/tools/text-diff/');
  await page.getByLabel('Original text').fill('First line\nOld sentence\nKeep this');
  await page.getByLabel('Updated text').fill('First line\nNew sentence\nKeep this\nOne more line');
  await expect(page.locator('.diff-removed')).toContainText('Old sentence');
  await expect(page.locator('.diff-added').nth(0)).toContainText('New sentence');
  await expect(page.locator('.diff-added').nth(1)).toContainText('One more line');
  await expect(page.locator('.stats-inline')).toContainText('Added:');
});

test('favicon generator exports browser and app icon assets', async ({ page }) => {
  await page.goto('/tools/favicon-generator/');
  await page.getByRole('button', { name: 'Generate favicon set' }).click();
  await expect(page.locator('.favicon-results > div')).toHaveCount(6);
  await expect(page.locator('a[download="favicon.ico"]')).toBeVisible();
  await expect(page.locator('a[download="favicon.svg"]')).toBeVisible();
});

test('JSON formatter validates, formats and minifies content', async ({ page }) => {
  await page.goto('/tools/json-formatter/');
  await page.getByLabel('JSON input').fill('{"z":1,"a":{"second":true,"first":false}}');
  await page.getByRole('button', { name: 'Format JSON' }).click();
  const output = page.locator('.json-output code');
  await expect(output).toContainText('"z": 1');
  await page.getByRole('button', { name: 'Minify' }).click();
  await expect(output).toHaveText('{"z":1,"a":{"second":true,"first":false}}');
});

test('contrast checker evaluates WCAG levels and can suggest a readable colour', async ({ page }) => {
  await page.goto('/tools/contrast-checker/');
  const ratio = page.locator('.contrast-ratio');
  await expect(ratio).toHaveText('13.26:1');
  await page.getByLabel('Text / foreground').fill('#6E6E6E');
  await expect(ratio).toHaveText('4.63:1');
  await expect(page.locator('.contrast-check-row').nth(0).locator('.contrast-status')).toHaveText('Pass');
  await expect(page.locator('.contrast-check-row').nth(1).locator('.contrast-status')).toHaveText('Does not pass');
  await page.getByLabel('Text / foreground').fill('#EEEEEE');
  await page.locator('#contrast-background').fill('#FFFFFF');
  await page.getByRole('button', { name: 'Suggest AA colour' }).click();
  const ratioValue = Number((await ratio.textContent())?.replace(':1', '') ?? 0);
  expect(ratioValue).toBeGreaterThanOrEqual(4.5);
});

test('PWA manifest is served and recent tools are stored locally', async ({ page }) => {
  await page.goto('/tools/json-formatter/');
  const recorded = await page.evaluate(() => JSON.parse(localStorage.getItem('minoak:recent-tools') || '[]'));
  expect(recorded[0].path).toBe('/tools/json-formatter/');
  await page.goto('/tools/');
  await expect(page.getByRole('heading', { name: 'Recently used' })).toBeVisible();
  await expect(page.locator('.recent-tool-link', { hasText: 'JSON formatter' })).toBeVisible();
  const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(manifestHref).toBeTruthy();
  const manifest = await page.request.get(new URL(manifestHref, page.url()).toString());
  expect(manifest.ok()).toBeTruthy();
  const worker = await page.request.get(new URL('sw.js', new URL(manifestHref, page.url())).toString());
  expect(worker.ok()).toBeTruthy();
  await page.getByRole('button', { name: 'Clear history' }).click();
  await expect(page.getByRole('heading', { name: 'Recently used' })).toBeHidden();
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
