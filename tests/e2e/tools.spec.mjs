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
    '/tools/json-formatter/', '/tools/calculator/', '/tools/unit-converter/',
    '/tools/date-calculator/', '/tools/focus-timer/', '/tools/password-generator/',
    '/tools/uuid-generator/', '/tools/hash-generator/', '/tools/text-encoder/',
    '/tools/slug-generator/', '/tools/lorem-generator/', '/tools/markdown-studio/',
    '/tools/csv-json-converter/', '/tools/xml-formatter/', '/tools/css-gradient-builder/',
    '/tools/pdf-watermark/', '/tools/color-converter/', '/tools/file-inspector/',
    '/tools/invoice-builder/', '/guides/', '/guides/image-formats/',
    '/guides/pdf-privacy/', '/guides/page-metadata/', '/guides/qr-codes/',
    '/guides/offline-tools/', '/guides/everyday-toolbox/', '/guides/security-privacy/',
    '/about/', '/privacy/', '/terms/', '/contact/',
  ];

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.ok(), 'Expected ' + route + ' to load successfully').toBeTruthy();
    await expect(page.locator('header.site-header')).toBeVisible();
    await expect(page).toHaveTitle(/.+/);
  }
});

test('contact page publishes a working email link and is reachable from the footer', async ({ page }) => {
  await page.goto('/contact/');
  const emailLink = page.getByRole('link', { name: 'minoak.contact@gmail.com' }).first();
  await expect(emailLink).toHaveAttribute('href', 'mailto:minoak.contact@gmail.com?subject=MINOAK%20contact');
  await expect(page.locator('footer.site-footer').getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('href', '/contact/');
  await page.locator('footer.site-footer').getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.getByText(/Do not send passwords, payment details, identity documents or private files/)).toBeVisible();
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
  const manifestData = await manifest.json();
  expect(manifestData.icons.some((icon) => icon.sizes === '192x192' && icon.type === 'image/png')).toBeTruthy();
  expect(manifestData.icons.some((icon) => icon.sizes === '512x512' && icon.type === 'image/png')).toBeTruthy();
  const iconDimensions = await page.evaluate(async () => Promise.all(['/icon-192.png', '/icon-512.png'].map(async (src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  })));
  expect(iconDimensions).toEqual([[192, 192], [512, 512]]);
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


test('scientific calculator evaluates expressions and blocks code input', async ({ page }) => {
  await page.goto('/tools/calculator/');
  await page.getByLabel('Expression').fill('2 + 3 * 4');
  await page.getByRole('button', { name: 'Calculate' }).click();
  await expect(page.locator('.calculator-result strong')).toHaveText('14');
  await page.getByLabel('Expression').fill('globalThis.alert(1)');
  await page.getByRole('button', { name: 'Calculate' }).click();
  await expect(page.locator('.calculator-result strong')).toHaveText('14');
  await expect(page.getByText('Use numbers, brackets and supported maths operators only.')).toBeVisible();
});

test('unit converter handles temperature and measurement categories', async ({ page }) => {
  await page.goto('/tools/unit-converter/');
  await expect(page.locator('.unit-answer strong')).toHaveText('0.001');
  await page.getByLabel('Category').selectOption('temperature');
  await page.getByLabel('From').selectOption('c');
  await page.locator('#unit-to').selectOption('f');
  await page.getByLabel('Value').fill('100');
  await expect(page.locator('.unit-answer strong')).toHaveText('212');
});

test('date calculator counts days and handles added calendar days', async ({ page }) => {
  await page.goto('/tools/date-calculator/');
  await page.getByLabel('Start date').fill('2025-01-01');
  await page.getByLabel('End date').fill('2025-01-31');
  await expect(page.locator('.date-answer strong')).toHaveText('30');
  await page.getByLabel('Starting date').fill('2024-02-27');
  await page.getByLabel('Days (negative to subtract)').fill('2');
  await expect(page.locator('.date-added-result code')).toHaveText('2024-02-29');
});

test('password generator makes the requested number of masked passwords', async ({ page }) => {
  await page.goto('/tools/password-generator/');
  await page.getByLabel('How many passwords?').selectOption('3');
  await page.getByRole('button', { name: 'Generate password' }).click();
  await expect(page.locator('.password-output')).toHaveCount(3);
  const first = page.locator('.password-output code').first();
  await expect(first).toContainText('••');
  await page.getByRole('button', { name: 'Show passwords' }).click();
  await expect(first).toHaveText(/[A-Za-z0-9!@#$%&*+\-=?_]{20}/);
});

test('UUID generator produces distinct UUID v4 identifiers', async ({ page }) => {
  await page.goto('/tools/uuid-generator/');
  const values = await page.locator('.uuid-row code').allTextContents();
  expect(values).toHaveLength(5);
  for (const value of values) expect(value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  expect(new Set(values).size).toBe(5);
});

test('hash generator returns the known SHA-256 digest for abc', async ({ page }) => {
  await page.goto('/tools/hash-generator/');
  await page.locator('#hash-text').fill('abc');
  await page.getByRole('button', { name: 'Generate hash' }).click();
  await expect(page.locator('.hash-result code')).toHaveText('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('CSV and JSON converter parses data and shows row output', async ({ page }) => {
  await page.goto('/tools/csv-json-converter/');
  await expect(page.locator('.json-output code')).toContainText('"name": "Ada"');
  await page.getByRole('button', { name: 'JSON → CSV' }).click();
  await page.locator('#csv-json-input').fill(JSON.stringify([{ name: 'Ada', note: 'clear' }, { name: 'Linus', note: 'two lines' }]));
  await expect(page.locator('.json-output code')).toContainText('Ada,clear');
  await expect(page.locator('.json-output code')).toContainText('Linus,two lines');
});

test('Markdown studio previews safe headings, emphasis and lists', async ({ page }) => {
  await page.goto('/tools/markdown-studio/');
  await page.getByLabel('Markdown source').fill('# Hello world\n\nA **bold** sentence.\n\n- One\n- Two');
  await expect(page.locator('.markdown-content h1')).toHaveText('Hello world');
  await expect(page.locator('.markdown-content strong')).toHaveText('bold');
  await expect(page.locator('.markdown-content li')).toHaveCount(2);
});

test('XML formatter formats well-formed content and rejects broken XML', async ({ page }) => {
  await page.goto('/tools/xml-formatter/');
  await page.getByLabel('XML source').fill('<root><item>One</item><item>Two</item></root>');
  await page.getByRole('button', { name: 'Format XML' }).click();
  await expect(page.locator('.json-output code')).toContainText('<root>');
  await expect(page.locator('.json-output code')).toContainText('  <item>One</item>');
  await page.getByLabel('XML source').fill('<root><item></root>');
  await page.getByRole('button', { name: 'Format XML' }).click();
  await expect(page.locator('.status-message')).toContainText('not well-formed');
});

test('gradient builder updates its preview when a colour changes', async ({ page }) => {
  await page.goto('/tools/css-gradient-builder/');
  const preview = page.locator('.gradient-preview');
  await expect(preview).toHaveAttribute('style', /linear-gradient/);
  await page.getByLabel('Stop 1 colour').evaluate((element) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(element, '#112233');
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(preview).toHaveAttribute('style', /rgb\(17,\s*34,\s*51\)/i);
});

test('colour converter shows matching HEX, RGB and HSL values', async ({ page }) => {
  await page.goto('/tools/color-converter/');
  await expect(page.locator('.colour-values')).toContainText('#B96C50');
  await expect(page.locator('.colour-values')).toContainText('185, 108, 80');
  await expect(page.locator('.colour-values')).toContainText('16°, 43%, 52%');
});

test('file inspector reads an image and creates a SHA-256 report', async ({ page }) => {
  await page.goto('/tools/file-inspector/');
  await page.locator('.upload-zone input[type="file"]').setInputFiles({
    name: 'inspect.svg',
    mimeType: 'image/svg+xml',
    buffer: svgFixture,
  });
  await expect(page.locator('.file-details')).toContainText('32 × 24 px');
  await expect(page.locator('.hash-result code')).toHaveText(/^[0-9a-f]{64}$/i);
});

test('PDF watermark tool creates a separate watermarked document', async ({ page }) => {
  await page.goto('/tools/pdf-watermark/');
  const source = await PDFDocument.create();
  source.addPage();
  await page.locator('input[type="file"]').setInputFiles({
    name: 'watermark-test.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await source.save()),
  });
  await page.getByLabel('Watermark text').fill('MINOAK TEST');
  await page.getByRole('button', { name: 'Create watermarked PDF' }).click();
  await expect(page.getByRole('link', { name: 'Download PDF' })).toBeVisible();
});

test('invoice builder calculates totals and exports a PDF', async ({ page }) => {
  await page.goto('/tools/invoice-builder/');
  await page.getByLabel('Customer / recipient name').fill('Example Customer');
  await expect(page.locator('.invoice-total-breakdown')).toContainText('€121.00');
  await page.getByRole('button', { name: 'Create invoice PDF' }).click();
  const invoiceLink = page.locator('a[download="INV-001.pdf"]');
  await expect(invoiceLink).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await invoiceLink.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('INV-001.pdf');
});

test('text encoder converts Unicode text using Base64', async ({ page }) => {
  await page.goto('/tools/text-encoder/');
  await page.getByLabel('Original text').fill('Minoak ✓');
  await expect(page.locator('.encoder-output')).toContainText('TWlub2FrIOKckw==');
  await page.getByRole('button', { name: 'Decode' }).click();
  await page.getByLabel('Encoded text').fill('TWlub2FrIOKckw==');
  await expect(page.locator('.encoder-output')).toContainText('Minoak ✓');
});

test('slug generator creates a clean URL path', async ({ page }) => {
  await page.goto('/tools/slug-generator/');
  await page.getByLabel('Title or phrase').fill('Crème brûlée & Café 101!');
  await expect(page.locator('.slug-output code')).toHaveText('creme-brulee-and-cafe-101');
});

test('focus timer starts and can be paused and reset', async ({ page }) => {
  await page.goto('/tools/focus-timer/');
  await page.getByRole('button', { name: 'Start session' }).click();
  await expect(page.getByText('IN SESSION')).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByRole('button', { name: 'Start session' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('.timer-face > span')).toHaveText('25:00');
});


test('homepage category shortcuts open the matching filtered tool list', async ({ page }) => {
  await page.goto('/');
  await page.locator('.home-category').filter({ hasText: 'Documents & PDF' }).click();
  await expect(page).toHaveURL(/category-2$/);
  await expect(page.locator('#category-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-tool-card]:visible')).toHaveCount(4);
  await expect(page.locator('[data-tool-card]:visible').first()).toContainText('PDF merger');
});

test('skip link moves keyboard focus to the main content', async ({ page }) => {
  await page.goto('/');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await skipLink.focus();
  await expect(skipLink).toBeVisible();
  await skipLink.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('homepage, tool catalogue and a file tool fit narrow mobile screens', async ({ page }) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/', '/tools/', '/tools/pdf-merger/']) {
      await page.goto(route);
      const dimensions = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth
      }));
      expect(dimensions.documentWidth, 'Horizontal overflow on ' + route + ' at ' + width + 'px').toBeLessThanOrEqual(dimensions.viewportWidth);
    }
  }
});
