import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const TARGET = process.env.SITE_TARGET === 'firebase' ? 'firebase' : 'github-pages';
const BASE_PATH = '/MINOAK';
const REWRITABLE = new Set(['.html', '.js', '.css', '.xml', '.txt', '.webmanifest']);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(filePath);
      continue;
    }

    const dot = entry.name.lastIndexOf('.');
    const extension = dot >= 0 ? entry.name.slice(dot) : '';
    if (!REWRITABLE.has(extension)) continue;

    const original = await readFile(filePath, 'utf8');
    let output = original;

    output = output.replace(/\b(href|src|action)=(["'])\/(?!\/|MINOAK\/)/g,
      (_match, attr, quote) => attr + '=' + quote + BASE_PATH + '/');
    output = output.replace(/(["'])\/(tools|guides|about|privacy|terms)(\/|#|["'])/g,
      (_match, quote, route, suffix) => quote + BASE_PATH + '/' + route + suffix);

    if (output !== original) await writeFile(filePath, output, 'utf8');
  }
}

if (TARGET === 'github-pages') {
  await walk(DIST);
}

const origin = TARGET === 'firebase'
  ? 'https://minoak-73d16.web.app'
  : 'https://echoairgroup.github.io';
const sitemapPath = TARGET === 'firebase'
  ? '/sitemap-index.xml'
  : BASE_PATH + '/sitemap-index.xml';
const robots = TARGET === 'firebase'
  ? 'User-agent: *\\nAllow: /\\n\\nSitemap: ' + origin + sitemapPath + '\\n'
  : 'User-agent: *\\nAllow: /\\n';

await writeFile(join(DIST, 'robots.txt'), robots, 'utf8');
console.log('Static output prepared for ' + TARGET + '.');
