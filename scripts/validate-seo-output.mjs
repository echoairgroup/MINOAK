import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const TARGET = process.env.SITE_TARGET === 'firebase' ? 'firebase' : 'github-pages';
const PRIMARY_ORIGIN = 'https://minoak-73d16.web.app';

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(path));
    else files.push(path);
  }

  return files;
}

function readMeta(html, name) {
  const match = html.match(new RegExp('<meta\\s+name="' + name + '"\\s+content="([^"]*)"[^>]*>', 'i'));
  return match?.[1] ?? null;
}

function readCanonical(html) {
  const match = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["'][^>]*>/i);
  return match?.[1] ?? null;
}

function readTitle(html) {
  return html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim() ?? null;
}

async function assertSitemap() {
  const indexPath = join(DIST, 'sitemap-index.xml');
  const indexInfo = await stat(indexPath).catch(() => null);
  if (!indexInfo?.isFile()) throw new Error('The Firebase build is missing sitemap-index.xml.');

  const indexXml = await readFile(indexPath, 'utf8');
  const childSitemaps = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (childSitemaps.length === 0) throw new Error('The sitemap index contains no child sitemap URLs.');

  const pageUrls = [];
  for (const url of childSitemaps) {
    if (!url.startsWith(PRIMARY_ORIGIN + '/')) {
      throw new Error('The sitemap index contains a non-canonical host: ' + url);
    }

    const childPath = join(DIST, new URL(url).pathname.replace(/^\//, ''));
    const childXml = await readFile(childPath, 'utf8');
    pageUrls.push(...[...childXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]));
  }

  if (pageUrls.length < 12) {
    throw new Error('The sitemap only contains ' + pageUrls.length + ' pages; expected at least 12 public pages.');
  }

  if (pageUrls.some((url) => !url.startsWith(PRIMARY_ORIGIN + '/'))) {
    throw new Error('The sitemap contains URLs outside the canonical Firebase domain.');
  }

  if (new Set(pageUrls).size !== pageUrls.length) {
    throw new Error('The sitemap contains duplicate page URLs.');
  }
}

async function main() {
  const files = await listFiles(DIST);
  const htmlFiles = files.filter((path) => path.endsWith('.html') && relative(DIST, path).split(sep).join('/') !== 'offline.html');

  if (htmlFiles.length < 12) {
    throw new Error('Only ' + htmlFiles.length + ' HTML pages were generated; expected at least 12.');
  }

  const titles = new Map();
  for (const path of htmlFiles) {
    const html = await readFile(path, 'utf8');
    const relativePath = relative(DIST, path).split(sep).join('/');
    const title = readTitle(html);
    const description = readMeta(html, 'description');
    const robots = readMeta(html, 'robots');
    const canonical = readCanonical(html);

    if (!title) throw new Error('Missing page title: ' + relativePath);
    if (!description || description.length < 50) {
      throw new Error('Missing or very short meta description: ' + relativePath);
    }
    if (!canonical?.startsWith(PRIMARY_ORIGIN + '/')) {
      throw new Error('Missing or incorrect canonical URL on ' + relativePath + ': ' + (canonical ?? 'none'));
    }

    const isNotFoundPage = relativePath === '404.html';
    const expectedRobots = TARGET === 'firebase' && !isNotFoundPage
      ? 'index,follow,max-image-preview:large'
      : 'noindex,follow';

    if (robots !== expectedRobots) {
      throw new Error('Unexpected robots directive on ' + relativePath + ': ' + (robots ?? 'none'));
    }

    const previousPath = titles.get(title);
    if (previousPath) {
      throw new Error('Duplicate page title "' + title + '" on ' + previousPath + ' and ' + relativePath);
    }
    titles.set(title, relativePath);
  }

  const robotsTxt = await readFile(join(DIST, 'robots.txt'), 'utf8');
  if (TARGET === 'firebase') {
    if (!robotsTxt.includes('Sitemap: ' + PRIMARY_ORIGIN + '/sitemap-index.xml')) {
      throw new Error('Firebase robots.txt does not reference the canonical sitemap index.');
    }
    await assertSitemap();
  } else if (/^Sitemap:/mi.test(robotsTxt)) {
    throw new Error('The GitHub Pages fallback must not advertise a duplicate sitemap.');
  }

  console.log('SEO output verified for ' + TARGET + ': ' + htmlFiles.length + ' pages, canonical URLs and robots directives are valid.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
