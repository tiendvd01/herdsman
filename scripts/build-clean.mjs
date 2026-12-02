// Runs `tauri build` with Cargo output in a throwaway temp dir, copies the
// bundles to ./release/ and deletes the temp dir, so repeated builds don't
// pile up multi-GB caches in src-tauri/target.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const bundles = process.argv[2] ?? 'dmg';
const root = path.resolve(import.meta.dirname, '..');
const cargoTarget = mkdtempSync(path.join(tmpdir(), 'herdsman-build-'));
const out = path.join(root, 'release');

let status = 1;
try {
  const r = spawnSync('pnpm', ['tauri', 'build', '--bundles', bundles], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, CARGO_TARGET_DIR: cargoTarget, CARGO_INCREMENTAL: '0' },
  });
  status = r.status ?? 1;
  const bundleDir = path.join(cargoTarget, 'release/bundle');
  if (status === 0 && existsSync(bundleDir)) {
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    cpSync(bundleDir, out, { recursive: true });
    console.log(`Bundles copied to ${out}`);
  }
} finally {
  rmSync(cargoTarget, { recursive: true, force: true });
  rmSync(path.join(root, 'node_modules/.vite'), { recursive: true, force: true });
}
process.exit(status);
