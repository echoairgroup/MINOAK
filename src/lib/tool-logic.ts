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
