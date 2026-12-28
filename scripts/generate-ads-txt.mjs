import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGET = process.env.SITE_TARGET === 'firebase' ? 'firebase' : 'github-pages';
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const configPath = fileURLToPath(new URL('../adsense.config.json', import.meta.url));
const adsenseConfig = JSON.parse(await readFile(configPath, 'utf8'));
const publisherId = typeof adsenseConfig.publisherId === 'string' ? adsenseConfig.publisherId.trim() : '';

if (TARGET !== 'firebase') {
  console.log('AdSense ads.txt generation skipped for the noindex GitHub Pages fallback.');
  process.exit(0);
}

const publisherMatch = publisherId.match(/^ca-pub-(\d{16})$/);
if (!publisherMatch) {
  throw new Error('adsense.config.json must contain a publisherId in the format ca-pub- followed by 16 digits.');
}

await mkdir(DIST, { recursive: true });
const adsTxt = `google.com, pub-${publisherMatch[1]}, DIRECT, f08c47fec0942fa0\\n`;
await writeFile(join(DIST, 'ads.txt'), adsTxt, 'utf8');

console.log('Generated Firebase ads.txt for the configured AdSense publisher.');
