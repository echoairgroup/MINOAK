export const IMAGE_LIMITS = {
  maxInputBytes: 30 * 1024 * 1024,
  maxDimensionInput: 12_000,
  maxOutputPixels: 40_000_000,
} as const;

export const PDF_LIMITS = {
  maxFiles: 15,
  maxTotalBytes: 100 * 1024 * 1024,
} as const;

export const QR_LIMITS = {
  maxCharacters: 2_000,
  minimumContrastRatio: 4.5,
  quietZoneModules: 4,
} as const;

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface PdfFileDescriptor {
  name: string;
  type: string;
  size: number;
}

export interface PaletteSwatch {
  hex: string;
  label: string;
}

export interface TextStatistics {
  words: number;
  characters: number;
  noSpaces: number;
  sentences: number;
  lines: number;
  paragraphs: number;
  readingMinutes: number;
}

export type TextTransform = 'upper' | 'lower' | 'title' | 'trim' | 'lines';

function readOptionalDimension(value: string, label: string): number | null {
  if (!value.trim()) return null;

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > IMAGE_LIMITS.maxDimensionInput) {
    throw new Error(`${label} must be a whole number between 1 and ${IMAGE_LIMITS.maxDimensionInput.toLocaleString('en-US')}.`);
  }

  return parsed;
}

export function getImageOutputDimensions(
  sourceWidth: number,
  sourceHeight: number,
  maxWidthValue: string,
  maxHeightValue: string,
): ImageDimensions {
  if (!Number.isSafeInteger(sourceWidth) || !Number.isSafeInteger(sourceHeight) || sourceWidth < 1 || sourceHeight < 1) {
    throw new Error('The image dimensions could not be read. Choose another image.');
  }

  const widthLimit = readOptionalDimension(maxWidthValue, 'Maximum width') ?? sourceWidth;
  const heightLimit = readOptionalDimension(maxHeightValue, 'Maximum height') ?? sourceHeight;
  const scale = Math.min(1, widthLimit / sourceWidth, heightLimit / sourceHeight);
  const width = Math.max(1, Math.floor(sourceWidth * scale));
  const height = Math.max(1, Math.floor(sourceHeight * scale));

  if (width * height > IMAGE_LIMITS.maxOutputPixels) {
    throw new Error('This image is too large to process safely in one browser canvas. Choose smaller output dimensions.');
  }

  return { width, height };
}

export function validatePdfSelection(
  currentFiles: readonly PdfFileDescriptor[],
  incomingFiles: readonly PdfFileDescriptor[],
): string | null {
  if (incomingFiles.length === 0) return null;

  const invalidFile = incomingFiles.find((file) =>
    file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'),
  );
  if (invalidFile) return `${invalidFile.name} is not a PDF file.`;

  const combined = [...currentFiles, ...incomingFiles];
  if (combined.length > PDF_LIMITS.maxFiles) {
    return `Choose up to ${PDF_LIMITS.maxFiles} PDF files at a time.`;
  }

  const totalBytes = combined.reduce((total, file) => total + file.size, 0);
  if (totalBytes > PDF_LIMITS.maxTotalBytes) {
    return 'The combined file size must stay below 100 MB.';
  }

  return null;
}

function parseHexColour(hex: string): [number, number, number] {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new Error('Enter a valid six-digit HEX colour.');
  }

  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

function lineariseColourChannel(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function getContrastRatio(foreground: string, background: string): number {
  const foregroundRgb = parseHexColour(foreground);
  const backgroundRgb = parseHexColour(background);

  const luminance = (rgb: number[]) =>
    0.2126 * lineariseColourChannel(rgb[0]) +
    0.7152 * lineariseColourChannel(rgb[1]) +
    0.0722 * lineariseColourChannel(rgb[2]);

  const first = luminance(foregroundRgb);
  const second = luminance(backgroundRgb);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function validateQrRequest(value: string, foreground: string, background: string): string | null {
  if (!value.trim()) return 'Enter a website address or some text first.';
  if (value.length > QR_LIMITS.maxCharacters) {
    return `Keep the QR content under ${QR_LIMITS.maxCharacters.toLocaleString('en-US')} characters.`;
  }

  try {
    if (getContrastRatio(foreground, background) < QR_LIMITS.minimumContrastRatio) {
      return 'Choose foreground and background colours with at least 4.5:1 contrast for more reliable scanning.';
    }
  } catch {
    return 'Choose valid foreground and background colours.';
  }

  return null;
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const [red, green, blue] = parseHexColour(hex).map((channel) => channel / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let hue = 0;

  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }

  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  return { h: hue, s: saturation, l: lightness };
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
  const offset = lightness - chroma / 2;
  let rgb: [number, number, number];

  if (hue < 60) rgb = [chroma, x, 0];
  else if (hue < 120) rgb = [x, chroma, 0];
  else if (hue < 180) rgb = [0, chroma, x];
  else if (hue < 240) rgb = [0, x, chroma];
  else if (hue < 300) rgb = [x, 0, chroma];
  else rgb = [chroma, 0, x];

  return `#${rgb.map((channel) => Math.round((channel + offset) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

export function buildPalette(base: string): PaletteSwatch[] {
  const { h, s, l } = hexToHsl(base);
  const offsets = [-42, -20, 0, 20, 42];
  const labels = ['Shade', 'Support', 'Anchor', 'Accent', 'Highlight'];

  return offsets.map((offset, index) => ({
    hex: hslToHex(
      (h + offset + 360) % 360,
      Math.min(0.82, Math.max(0.22, s + (index === 0 ? -0.08 : 0.02))),
      Math.min(0.78, Math.max(0.25, l + (index < 2 ? 0.14 : index > 2 ? -0.06 : 0))),
    ),
    label: labels[index],
  }));
}

export function countCharacters(value: string): number {
  // Array.from counts Unicode code points, so a common emoji is not counted as two UTF-16 units.
  return Array.from(value).length;
}

export function getTextStatistics(value: string): TextStatistics {
  const trimmed = value.trim();
  const words = trimmed ? trimmed.split(/\s+/u).length : 0;
  const sentences = trimmed
    ? (trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/gu) ?? []).filter((part) => part.trim()).length
    : 0;
  const lines = value ? value.split(/\r\n|\r|\n/u).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/u).filter((part) => part.trim()).length : 0;

  return {
    words,
    characters: countCharacters(value),
    noSpaces: countCharacters(value.replace(/\s/gu, '')),
    sentences,
    lines,
    paragraphs,
    readingMinutes: words ? Math.max(1, Math.ceil(words / 225)) : 0,
  };
}

export function transformText(value: string, mode: TextTransform): string {
  switch (mode) {
    case 'upper':
      return value.toLocaleUpperCase();
    case 'lower':
      return value.toLocaleLowerCase();
    case 'title':
      return value.toLocaleLowerCase().replace(/(^|\s)(\p{L})/gu, (_match, space: string, letter: string) =>
        space + letter.toLocaleUpperCase(),
      );
    case 'trim':
      return value
        .split(/\r\n|\r|\n/u)
        .map((line) => line.trim().replace(/\s+/gu, ' '))
        .filter(Boolean)
        .join('\n');
    case 'lines':
      return [...new Set(value.split(/\r\n|\r|\n/u))].join('\n');
  }
}

export interface MetaPreviewAddress {
  hostname: string;
  path: string;
}

export function parseMetaPreviewAddress(value: string): MetaPreviewAddress | null {
  try {
    const parsed = new URL(value.trim());
    if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || !parsed.hostname) return null;

    return {
      hostname: parsed.hostname,
      path: parsed.pathname.split('/').filter(Boolean).join(' › '),
    };
  } catch {
    return null;
  }
}

export function escapeMetaAttribute(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function buildMetaTags(title: string, description: string): string {
  return `<title>${escapeMetaAttribute(title)}</title>\n<meta name="description" content="${escapeMetaAttribute(description)}">`;
}


export interface PdfPageGroup {
  label: string;
  pages: number[];
}

/** Parse semicolon-separated output groups and comma/range page selectors. */
export function parsePdfPageGroups(value: string, pageCount: number): PdfPageGroup[] {
  if (!Number.isSafeInteger(pageCount) || pageCount < 1) throw new Error('The PDF does not contain readable pages.');
  const rawGroups = value.split(';').map((part) => part.trim()).filter(Boolean);
  if (!rawGroups.length) throw new Error('Enter one or more page numbers, for example 1-3; 4-6.');

  return rawGroups.map((group, groupIndex) => {
    const pages: number[] = [];
    const seen = new Set<number>();
    for (const token of group.split(',').map((part) => part.trim()).filter(Boolean)) {
      const match = token.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
      if (!match) throw new Error('Use page numbers and ranges such as 1-3, 5, 8-10.');
      const start = Number(match[1]);
      const end = match[2] ? Number(match[2]) : start;
      if (start < 1 || end < start || end > pageCount) {
        throw new Error('Every page must be between 1 and ' + pageCount + ', and ranges must be in ascending order.');
      }
      for (let page = start; page <= end; page += 1) {
        if (seen.has(page)) throw new Error('A page appears more than once in the same output group.');
        seen.add(page);
        pages.push(page - 1);
      }
    }
    if (!pages.length) throw new Error('Each output group must contain at least one page.');
    return { label: 'Part ' + (groupIndex + 1), pages };
  });
}

export type DiffKind = 'same' | 'added' | 'removed';
export interface DiffLine {
  kind: DiffKind;
  value: string;
  oldLine?: number;
  newLine?: number;
}
export interface TextDiffResult {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
}

/** Bounded LCS line diff. The cap keeps work predictable in a browser tab. */
export function buildLineDiff(before: string, after: string, maxLines = 400): TextDiffResult {
  const oldLines = before === '' ? [] : before.replace(/\r\n?/gu, '\n').split('\n');
  const newLines = after === '' ? [] : after.replace(/\r\n?/gu, '\n').split('\n');
  if (oldLines.length > maxLines || newLines.length > maxLines) {
    throw new Error('Compare up to ' + maxLines + ' lines on each side at a time.');
  }

  const width = newLines.length + 1;
  const table = new Uint16Array((oldLines.length + 1) * width);
  for (let i = oldLines.length - 1; i >= 0; i -= 1) {
    for (let j = newLines.length - 1; j >= 0; j -= 1) {
      const index = i * width + j;
      table[index] = oldLines[i] === newLines[j]
        ? table[(i + 1) * width + j + 1] + 1
        : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldNumber = 1;
  let newNumber = 1;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < oldLines.length || j < newLines.length) {
    if (i < oldLines.length && j < newLines.length && oldLines[i] === newLines[j]) {
      lines.push({ kind: 'same', value: oldLines[i], oldLine: oldNumber++, newLine: newNumber++ });
      unchanged += 1;
      i += 1;
      j += 1;
    } else if (i < oldLines.length && (j >= newLines.length || table[(i + 1) * width + j] >= table[i * width + j + 1])) {
      lines.push({ kind: 'removed', value: oldLines[i], oldLine: oldNumber++ });
      removed += 1;
      i += 1;
    } else {
      lines.push({ kind: 'added', value: newLines[j], newLine: newNumber++ });
      added += 1;
      j += 1;
    }
  }

  return { lines, added, removed, unchanged };
}

export interface ReadabilityMetrics {
  score: number | null;
  averageSentenceLength: number;
  syllablesPerWord: number;
  label: string;
}

/** Flesch Reading Ease is an English-language estimate; syllables are heuristic. */
export function getReadabilityMetrics(value: string): ReadabilityMetrics {
  const words = value.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) ?? [];
  const sentences = (value.match(/[.!?]+(?:\s|$)/gu) ?? []).length || (words.length ? 1 : 0);
  if (!words.length) return { score: null, averageSentenceLength: 0, syllablesPerWord: 0, label: 'Add text to estimate readability' };

  const syllables = words.reduce((sum, word) => {
    const groups = word.replace(/(?:e|es)$/u, '').match(/[aeiouy]+/gu);
    return sum + Math.max(1, groups?.length ?? 0);
  }, 0);
  const averageSentenceLength = words.length / sentences;
  const syllablesPerWord = syllables / words.length;
  const score = Math.max(0, Math.min(100, 206.835 - 1.015 * averageSentenceLength - 84.6 * syllablesPerWord));
  const label = score >= 90 ? 'Very easy' : score >= 80 ? 'Easy' : score >= 70 ? 'Fairly easy' : score >= 60 ? 'Plain English' : score >= 50 ? 'Fairly difficult' : score >= 30 ? 'Difficult' : 'Very difficult';
  return { score: Math.round(score), averageSentenceLength: Math.round(averageSentenceLength * 10) / 10, syllablesPerWord: Math.round(syllablesPerWord * 10) / 10, label };
}

function mixHex(first: string, second: string, amount: number): string {
  const a = parseHexColour(first);
  const b = parseHexColour(second);
  return '#' + a.map((channel, index) => Math.round(channel + (b[index] - channel) * amount).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Finds the smallest RGB blend towards black or white that reaches the requested ratio. */
export function suggestAccessibleForeground(foreground: string, background: string, target = 4.5): string {
  if (getContrastRatio(foreground, background) >= target) return foreground.toUpperCase();
  const candidates: Array<{ colour: string; distance: number }> = [];
  for (const endpoint of ['#000000', '#FFFFFF']) {
    if (getContrastRatio(endpoint, background) < target) continue;
    let low = 0;
    let high = 1;
    for (let iteration = 0; iteration < 24; iteration += 1) {
      const middle = (low + high) / 2;
      if (getContrastRatio(mixHex(foreground, endpoint, middle), background) >= target) high = middle;
      else low = middle;
    }
    const colour = mixHex(foreground, endpoint, high);
    const start = parseHexColour(foreground);
    const end = parseHexColour(colour);
    const distance = Math.sqrt(start.reduce((sum, channel, index) => sum + (channel - end[index]) ** 2, 0));
    candidates.push({ colour, distance });
  }
  candidates.sort((a, b) => a.distance - b.distance);
  if (!candidates.length) throw new Error('No accessible foreground colour could be found for this background.');
  return candidates[0].colour;
}

export function buildSocialMetaTags(title: string, description: string, url: string, image = ''): string {
  const safeTitle = escapeMetaAttribute(title);
  const safeDescription = escapeMetaAttribute(description);
  const safeUrl = escapeMetaAttribute(url);
  const validImage = parseMetaPreviewAddress(image) ? image.trim() : '';
  const tags = [
    '<title>' + safeTitle + '</title>',
    '<meta name="description" content="' + safeDescription + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + safeTitle + '">',
    '<meta property="og:description" content="' + safeDescription + '">',
    '<meta property="og:url" content="' + safeUrl + '">',
    '<meta name="twitter:card" content="' + (validImage ? 'summary_large_image' : 'summary') + '">',
    '<meta name="twitter:title" content="' + safeTitle + '">',
    '<meta name="twitter:description" content="' + safeDescription + '">',
  ];
  if (validImage) {
    const safeImage = escapeMetaAttribute(validImage);
    tags.push('<meta property="og:image" content="' + safeImage + '">');
    tags.push('<meta name="twitter:image" content="' + safeImage + '">');
  }
  return tags.join('\n');
}

export function buildPaletteCss(palette: readonly PaletteSwatch[]): string {
  const names = ['shade', 'support', 'anchor', 'accent', 'highlight'];
  return ':root {\n' + palette.map((swatch, index) => '  --colour-' + names[index] + ': ' + swatch.hex + ';').join('\n') + '\n}';
}

export function buildPaletteJson(palette: readonly PaletteSwatch[]): string {
  return JSON.stringify(palette.map((swatch) => ({ name: swatch.label, hex: swatch.hex })), null, 2);
}
