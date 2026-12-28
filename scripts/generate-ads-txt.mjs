import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TARGET = process.env.SITE_TARGET === 'firebase' ? 'firebase' : 'github-pages';
const clientId = (process.env.PUBLIC_ADSENSE_CLIENT_ID ?? '').trim();
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

if (TARGET !== 'firebase' || !clientId) {
  console.log('AdSense ads.txt generation skipped: no Firebase publisher ID is configured.');
  process.exit(0);
}

const publisherMatch = clientId.match(/^ca-pub-(\\d{16})$/);
if (!publisherMatch) {
  throw new Error('PUBLIC_ADSENSE_CLIENT_ID must use the format ca-pub- followed by 16 digits.');
}

await mkdir(DIST, { recursive: true });
const adsTxt = `google.com, pub-${publisherMatch[1]}, DIRECT, f08c47fec0942fa0\\n`;
await writeFile(join(DIST, 'ads.txt'), adsTxt, 'utf8');

console.log('Generated Firebase ads.txt for the configured AdSense publisher.');
