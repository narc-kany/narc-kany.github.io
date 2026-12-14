// Finds every *.test.js under apps/ and runs them with node:test (Node 20 compatible).
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'artifacts', 'dist']);

function find(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIP.has(entry.name) ? [] : find(full);
    return entry.name.endsWith('.test.js') ? [full] : [];
  });
}

const files = find(appsDir).sort();
if (!files.length) {
  console.error('No *.test.js files found');
  process.exit(1);
}
const result = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit', cwd: appsDir });
process.exit(result.status ?? 1);
