import { readFile } from 'node:fs/promises';

const output = new globalThis.URL('../dist-pages/', import.meta.url);
const indexHtml = await readFile(new globalThis.URL('index.html', output), 'utf8');
const manifestText = await readFile(new globalThis.URL('manifest.webmanifest', output), 'utf8');
const serviceWorker = await readFile(new globalThis.URL('sw.js', output), 'utf8');
const manifest = JSON.parse(manifestText);
const basePath = '/jiuziqiai/v2/';
const manifestHref = indexHtml.match(/<link[^>]+rel="manifest"[^>]+href="([^"]+)"/)?.[1];

if (!indexHtml.includes(basePath + 'assets/')) {
  throw new Error('Production HTML does not reference the GitHub Pages v2 asset base path.');
}
if (!manifestHref) {
  throw new Error('Production HTML is missing its web app manifest link.');
}
const resolvedManifest = new globalThis.URL(manifestHref, 'https://pages.example' + basePath);
if (!resolvedManifest.pathname.startsWith(basePath)) {
  throw new Error('Manifest link escapes the /jiuziqiai/v2/ deployment directory.');
}
if (manifest.scope !== './' || manifest.start_url !== './#/analysis') {
  throw new Error('Manifest scope or start URL is not relative to the 2.0 deployment directory.');
}
for (const icon of manifest.icons ?? []) {
  const resolvedIcon = new globalThis.URL(icon.src, resolvedManifest);
  if (!resolvedIcon.pathname.startsWith(basePath)) {
    throw new Error('An application icon escapes the 2.0 deployment directory.');
  }
}
if (!serviceWorker.includes('globalThis.registration.scope')) {
  throw new Error('Service worker scope is not derived from its registration directory.');
}
console.info('GitHub Pages subpath checks passed for ' + basePath);
