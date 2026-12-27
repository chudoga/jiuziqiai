import { cp, mkdir, readdir, rm } from 'node:fs/promises';

const output = new URL('../dist-pages/', import.meta.url);
const deploymentRoot = new URL('jiuziqiai/', output);
const deploymentDirectory = new URL('v2/', deploymentRoot);

await rm(deploymentRoot, { recursive: true, force: true });
await mkdir(deploymentDirectory, { recursive: true });

for (const entry of await readdir(output)) {
  if (entry === 'jiuziqiai') continue;
  await cp(new URL(entry, output), new URL(entry, deploymentDirectory), { recursive: true });
}
console.info('Staged Pages preview at dist-pages/jiuziqiai/v2/.');
