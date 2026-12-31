import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, execPath, exit } from 'node:process';

const root = fileURLToPath(new globalThis.URL('../', import.meta.url));
const viteCli = resolve(root, 'node_modules/vite/bin/vite.js');
const result = spawnSync(execPath, [viteCli, 'build', '--outDir', 'dist-pages'], {
  cwd: root,
  env: { ...env, GITHUB_PAGES: 'true', VITE_ENABLE_E2E: 'false' },
  stdio: 'inherit',
});

if (result.status !== 0) exit(result.status ?? 1);
