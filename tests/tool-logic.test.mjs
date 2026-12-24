import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IMAGE_LIMITS,
  PDF_LIMITS,
  QR_LIMITS,
  buildMetaTags,
  buildPalette,
  countCharacters,
  escapeMetaAttribute,
  getContrastRatio,
  getImageOutputDimensions,
  getTextStatistics,
  parseMetaPreviewAddress,
  validatePdfSelection,
  validateQrRequest,
  transformText,
} from '../src/lib/tool-logic.ts';

test('image resizing fits both limits without changing the aspect ratio', () => {
  assert.deepEqual(getImageOutputDimensions(4000, 3000, '1000', '800'), {
    width: 1000,
    height: 750,
  });
});

test('image resizing never upscales an image', () => {
  assert.deepEqual(getImageOutputDimensions(800, 600, '1600', ''), {
    width: 800,
    height: 600,
  });
});

test('image resizing rejects invalid dimensions', () => {
  for (const value of ['0', '-1', '12.5', '12001', 'not-a-number']) {
    assert.throws(() => getImageOutputDimensions(800, 600, value, ''), /whole number/);
  }
  assert.throws(() => getImageOutputDimensions(0, 600, '', ''), /dimensions could not be read/);
});

test('image resizing protects the browser canvas pixel budget', () => {
  assert.throws(
    () => getImageOutputDimensions(10_000, 5_000, '', ''),
    /too large to process safely/,
  );
  assert.deepEqual(getImageOutputDimensions(10_000, 5_000, '6000', ''), {
    width: 6000,
    height: 3000,
  });
  assert.equal(IMAGE_LIMITS.maxOutputPixels, 40_000_000);
});

test('PDF selection accepts valid PDF extensions when browser MIME metadata is absent', () => {
  assert.equal(
    validatePdfSelection([], [{ name: 'document.PDF', type: '', size: 1024 }]),
    null,
  );
});

test('PDF selection rejects non-PDF files and enforces the file-count limit', () => {
  assert.match(
    validatePdfSelection([], [{ name: 'notes.txt', type: 'text/plain', size: 10 }]) ?? '',
    /not a PDF/,
  );

  const existing = Array.from({ length: PDF_LIMITS.maxFiles }, (_, index) => ({
    name: `file-${index}.pdf`,
    type: 'application/pdf',
    size: 1024,
  }));
  assert.match(
    validatePdfSelection(existing, [{ name: 'extra.pdf', type: 'application/pdf', size: 1024 }]) ?? '',
    /up to 15/,
  );
});

test('PDF selection enforces the combined input-size limit', () => {
  assert.match(
    validatePdfSelection([], [
      { name: 'large-a.pdf', type: 'application/pdf', size: PDF_LIMITS.maxTotalBytes / 2 },
      { name: 'large-b.pdf', type: 'application/pdf', size: PDF_LIMITS.maxTotalBytes / 2 + 1 },
    ]) ?? '',
    /100 MB/,
  );
});

test('QR contrast uses WCAG relative luminance and rejects insufficient contrast', () => {
  assert.ok(getContrastRatio('#000000', '#FFFFFF') > 20);
  assert.ok(getContrastRatio('#767676', '#FFFFFF') >= QR_LIMITS.minimumContrastRatio);
  assert.equal(validateQrRequest('https://example.com', '#222222', '#FFFFFF'), null);
  assert.match(
    validateQrRequest('https://example.com', '#EEEEEE', '#FFFFFF') ?? '',
    /4.5:1/,
  );
});

test('QR validation catches empty and overly long content', () => {
  assert.match(validateQrRequest('   ', '#000000', '#FFFFFF') ?? '', /Enter/);
  assert.match(
    validateQrRequest('x'.repeat(QR_LIMITS.maxCharacters + 1), '#000000', '#FFFFFF') ?? '',
    /2,000 characters/,
  );
});

test('palette generation always returns five valid HEX colours', () => {
  const palette = buildPalette('#B96C50');
  assert.equal(palette.length, 5);
  assert.deepEqual(palette.map((swatch) => swatch.label), [
    'Shade',
    'Support',
    'Anchor',
    'Accent',
    'Highlight',
  ]);
  assert.ok(palette.every((swatch) => /^#[0-9A-F]{6}$/.test(swatch.hex)));
  assert.equal(new Set(palette.map((swatch) => swatch.hex)).size, 5);
});

test('palette generation handles grayscale and rejects malformed colours', () => {
  assert.ok(buildPalette('#777777').every((swatch) => /^#[0-9A-F]{6}$/.test(swatch.hex)));
  assert.throws(() => buildPalette('not-a-colour'), /valid six-digit HEX/);
});

test('text counters handle empty text and Unicode characters', () => {
  assert.deepEqual(getTextStatistics(''), {
    words: 0,
    characters: 0,
    noSpaces: 0,
    sentences: 0,
    lines: 0,
    paragraphs: 0,
    readingMinutes: 0,
  });

  const stats = getTextStatistics('Hi 👋 world.\n\nAgain!');
  assert.equal(stats.words, 4);
  assert.equal(stats.characters, countCharacters('Hi 👋 world.\n\nAgain!'));
  assert.equal(stats.characters, 19);
  assert.equal(stats.noSpaces, 15);
  assert.equal(stats.sentences, 2);
  assert.equal(stats.lines, 3);
  assert.equal(stats.paragraphs, 2);
  assert.equal(stats.readingMinutes, 1);
});

test('text counters recognise CRLF and repeated whitespace', () => {
  const stats = getTextStatistics('one  two\r\nthree');
  assert.equal(stats.words, 3);
  assert.equal(stats.lines, 2);
});

test('meta preview accepts only absolute HTTP and HTTPS addresses', () => {
  assert.deepEqual(parseMetaPreviewAddress('https://example.com/a/b?x=1#top'), {
    hostname: 'example.com',
    path: 'a › b',
  });
  assert.deepEqual(parseMetaPreviewAddress('http://localhost:3000/'), {
    hostname: 'localhost',
    path: '',
  });
  for (const value of ['', 'example.com', 'javascript:alert(1)', 'data:text/html,test', 'ftp://example.com']) {
    assert.equal(parseMetaPreviewAddress(value), null);
  }
});

test('meta tag output escapes user-controlled HTML and quotes', () => {
  assert.equal(
    escapeMetaAttribute('A & "B" <C>'),
    'A &amp; &quot;B&quot; &lt;C&gt;',
  );
  const tags = buildMetaTags('</title><script>alert(1)</script>', 'A "quote" & a <tag>');
  assert.ok(!tags.includes('<script>'));
  assert.ok(tags.includes('&lt;script&gt;'));
});

test('text transformations preserve order and remove exact duplicate lines', () => {
  assert.equal(transformText('  hello   world  \n\n second line ', 'trim'), 'hello world\nsecond line');
  assert.equal(transformText('one\ntwo\none\nTwo', 'lines'), 'one\ntwo\nTwo');
  assert.equal(transformText('Hello WORLD', 'lower'), 'hello world');
  assert.equal(transformText('Hello world', 'upper'), 'HELLO WORLD');
  assert.equal(transformText('hello WORLD\nsecond LINE', 'title'), 'Hello World\nSecond Line');
});


import {
  buildLineDiff,
  buildPaletteCss,
  buildPaletteJson,
  buildSocialMetaTags,
  getReadabilityMetrics,
  parsePdfPageGroups,
  suggestAccessibleForeground,
} from '../src/lib/tool-logic.ts';

test('PDF page groups parse pages, comma lists and multiple output groups', () => {
  assert.deepEqual(parsePdfPageGroups('1-3, 5; 7-8', 8), [
    { label: 'Part 1', pages: [0, 1, 2, 4] },
    { label: 'Part 2', pages: [6, 7] },
  ]);
  assert.throws(() => parsePdfPageGroups('1-9', 8), /between 1 and 8/);
  assert.throws(() => parsePdfPageGroups('2-1', 8), /ascending order/);
  assert.throws(() => parsePdfPageGroups('1, 1', 8), /more than once/);
});

test('line diff reports additions, removals and stable lines', () => {
  const diff = buildLineDiff('alpha\nbeta\nkeep', 'alpha\nchanged\nkeep\nextra');
  assert.equal(diff.added, 2);
  assert.equal(diff.removed, 1);
  assert.equal(diff.unchanged, 2);
  assert.deepEqual(diff.lines.map((line) => line.kind), ['same', 'removed', 'added', 'same', 'added']);
  assert.throws(() => buildLineDiff('a\nb\nc', 'a', 2), /up to 2 lines/);
});

test('readability estimate is bounded and handles empty text', () => {
  assert.equal(getReadabilityMetrics('').score, null);
  const result = getReadabilityMetrics('The cat sat. The dog ran.');
  assert.ok(result.score !== null && result.score >= 0 && result.score <= 100);
  assert.ok(result.averageSentenceLength > 0);
});

test('contrast suggestion meets WCAG AA with minimal dark/light adjustment', () => {
  const suggestion = suggestAccessibleForeground('#EEEEEE', '#FFFFFF');
  assert.ok(getContrastRatio(suggestion, '#FFFFFF') >= 4.5);
  assert.equal(suggestAccessibleForeground('#222222', '#FFFFFF'), '#222222');
});

test('social meta tags escape content and include share image tags only for safe URLs', () => {
  const unsafe = buildSocialMetaTags('<script>', 'A & B', 'https://example.com', 'javascript:alert(1)');
  assert.ok(!unsafe.includes('<script>'));
  assert.ok(!unsafe.includes('og:image'));
  const safe = buildSocialMetaTags('Title', 'Description', 'https://example.com', 'https://example.com/social.png');
  assert.ok(safe.includes('og:image'));
  assert.ok(safe.includes('summary_large_image'));
});

test('palette exports CSS and JSON with all five swatches', () => {
  const palette = buildPalette('#B96C50');
  assert.match(buildPaletteCss(palette), /--colour-anchor: #[0-9A-F]{6}/);
  assert.equal(JSON.parse(buildPaletteJson(palette)).length, 5);
});


test('line diff handles an empty side without inventing a blank line', () => {
  const added = buildLineDiff('', 'first\nsecond');
  assert.equal(added.added, 2);
  assert.equal(added.removed, 0);
  assert.deepEqual(added.lines.map((line) => line.kind), ['added', 'added']);

  const removed = buildLineDiff('first\nsecond', '');
  assert.equal(removed.removed, 2);
  assert.equal(removed.added, 0);
  assert.deepEqual(removed.lines.map((line) => line.kind), ['removed', 'removed']);
});


import {
  addCalendarDays,
  buildGradientCss,
  calculateExpression,
  convertUnit,
  csvToJson,
  dateDifference,
  decodeBase64,
  encodeBase64,
  hexToRgb,
  jsonToCsv,
  parseCsv,
  parseIsoDate,
  rgbToHex,
  rgbToHsl,
  slugify,
} from '../src/lib/extra-tools.ts';

test('unit conversion handles metric, imperial, temperature and binary storage', () => {
  assert.equal(convertUnit(1, 'length', 'km', 'm'), 1000);
  assert.equal(convertUnit(100, 'temperature', 'c', 'f'), 212);
  assert.ok(Math.abs(convertUnit(32, 'temperature', 'f', 'c')) < 1e-10);
  assert.equal(convertUnit(1, 'data', 'KiB', 'B'), 1024);
  assert.throws(() => convertUnit(1, 'length', 'm', 'kg'), /Choose two units/);
  assert.throws(() => convertUnit(Number.NaN, 'length', 'm', 'km'), /finite number/);
});

test('date tools validate calendar dates and handle leap days', () => {
  assert.equal(parseIsoDate('2024-02-29'), Date.parse('2024-02-29T00:00:00.000Z'));
  assert.throws(() => parseIsoDate('2025-02-29'), /real calendar date/);
  assert.equal(addCalendarDays('2024-02-27', 2), '2024-02-29');
  assert.equal(addCalendarDays('2024-03-01', -1), '2024-02-29');
  assert.equal(dateDifference('2025-01-01', '2025-01-31').days, 30);
  assert.throws(() => addCalendarDays('2025-01-01', 1.5), /whole number/);
});

test('slug generation normalises accents and punctuation', () => {
  assert.equal(slugify('Crème brûlée & Café 101'), 'creme-brulee-and-cafe-101');
  assert.equal(slugify('  A tidy URL!  '), 'a-tidy-url');
});

test('Base64 round-trips UTF-8 Unicode and rejects malformed input', () => {
  const value = 'MINOAK ✓ – crème brûlée';
  assert.equal(decodeBase64(encodeBase64(value)), value);
  assert.throws(() => decodeBase64('%%%'), /valid standard Base64/);
  assert.throws(() => decodeBase64('/w=='), /encoded data/);
});

test('CSV parser supports quoted delimiters, escaped quotes and embedded newlines', () => {
  const csv = 'name,note\n"Ada","said ""hello"""\n"Linus","multi\nline"';
  assert.deepEqual(parseCsv(csv), [
    ['name', 'note'],
    ['Ada', 'said "hello"'],
    ['Linus', 'multi\nline'],
  ]);
  assert.deepEqual(csvToJson(csv), [
    { name: 'Ada', note: 'said "hello"' },
    { name: 'Linus', note: 'multi\nline' },
  ]);
  const exported = jsonToCsv([{ name: 'Ada', note: 'said "hello"' }, { name: 'Linus', note: 'multi\nline' }]);
  assert.deepEqual(csvToJson(exported), [
    { name: 'Ada', note: 'said "hello"' },
    { name: 'Linus', note: 'multi\nline' },
  ]);
  assert.throws(() => csvToJson('name,name\nAda,Bob'), /unique/);
});

test('colour conversion maps HEX, RGB and HSL accurately', () => {
  assert.deepEqual(hexToRgb('#FF0000'), [255, 0, 0]);
  assert.equal(rgbToHex(255, 0, 0), '#FF0000');
  assert.deepEqual(rgbToHsl(255, 0, 0), [0, 100, 50]);
  assert.throws(() => rgbToHex(256, 0, 0), /whole numbers/);
});

test('gradient builder emits valid linear-gradient CSS and validates its stops', () => {
  assert.equal(buildGradientCss(90, [
    { color: '#000000', position: 0 },
    { color: '#FFFFFF', position: 100 },
  ]), 'linear-gradient(90deg, #000000 0%, #FFFFFF 100%)');
  assert.throws(() => buildGradientCss(90, [{ color: '#000000', position: 0 }]), /between two and six/);
  assert.throws(() => buildGradientCss(361, [{ color: '#000000', position: 0 }, { color: '#FFFFFF', position: 100 }]), /angle/);
});

test('scientific calculator evaluates maths without evaluating source code', () => {
  assert.equal(calculateExpression('2 + 3 * 4'), 14);
  assert.equal(calculateExpression('sqrt(144) + max(2, 5)'), 17);
  assert.ok(Math.abs(calculateExpression('sin(pi / 2)   ') - 1) < 1e-10);
  assert.equal(calculateExpression('2 ** 3 ** 2'), 512);
  assert.throws(() => calculateExpression('1 / 0'), /Division by zero/);
  assert.throws(() => calculateExpression('globalThis.alert(1)'), /supported maths operators/);
  assert.throws(() => calculateExpression('sqrt(-1)'), /positive input/);
});
