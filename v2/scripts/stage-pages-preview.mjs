import { cp, mkdir, readdir, rm } from 'node:fs/promises';

const output = new globalThis.URL('../dist-pages/', import.meta.url);
const deploymentRoot = new globalThis.URL('jiuziqiai/', output);
const deploymentDirectory = new globalThis.URL('v2/', deploymentRoot);

await rm(deploymentRoot, { recursive: true, force: true });
await mkdir(deploymentDirectory, { recursive: true });

for (const entry of await readdir(output)) {
  if (entry === 'jiuziqiai') continue;
  await cp(new globalThis.URL(entry, output), new globalThis.URL(entry, deploymentDirectory), { recursive: true });
}
console.info('Staged Pages preview at dist-pages/jiuziqiai/v2/.');
