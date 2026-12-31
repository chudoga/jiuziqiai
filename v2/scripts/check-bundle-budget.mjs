import { readdir, stat } from 'node:fs/promises';
import { argv } from 'node:process';

const outputDirectory = argv[2] ?? 'dist';
const assetsDirectory = new globalThis.URL('../' + outputDirectory + '/assets/', import.meta.url);
const entries = await readdir(assetsDirectory);
const assets = await Promise.all(entries.map(async (name) => ({
  name,
  bytes: (await stat(new globalThis.URL(name, assetsDirectory))).size,
})));
const javascript = assets.filter((asset) => asset.name.endsWith('.js'));
const stylesheets = assets.filter((asset) => asset.name.endsWith('.css'));
const totalJavaScript = javascript.reduce((sum, asset) => sum + asset.bytes, 0);
const mainChunk = javascript.find((asset) => /^index-.*\.js$/.test(asset.name));
const largestChunk = javascript.reduce((largest, asset) => asset.bytes > largest.bytes ? asset : largest, { name: 'none', bytes: 0 });
const totalCss = stylesheets.reduce((sum, asset) => sum + asset.bytes, 0);

const budgets = [
  { label: 'main JavaScript chunk', actual: mainChunk?.bytes ?? 0, limit: 180 * 1024 },
  { label: 'largest JavaScript chunk', actual: largestChunk.bytes, limit: 180 * 1024 },
  // Keep the main-chunk cap unchanged; allow 1 KB for the explicit five-level engine profile contract.
  { label: 'all JavaScript chunks', actual: totalJavaScript, limit: 323 * 1024 },
  { label: 'all CSS chunks', actual: totalCss, limit: 80 * 1024 },
];

for (const budget of budgets) {
  console.info(budget.label + ': ' + Math.ceil(budget.actual / 1024) + ' KB / ' + Math.ceil(budget.limit / 1024) + ' KB');
  if (budget.actual === 0 || budget.actual > budget.limit) {
    throw new Error('Bundle budget exceeded: ' + budget.label);
  }
}
console.info('Bundle budgets passed.');
