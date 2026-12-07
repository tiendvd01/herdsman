// Clear previous bundles while reusing Cargo's compiled output.
import { spawnSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import path from 'node:path';

const bundles = process.argv[2] ?? 'dmg';
const root = path.resolve(import.meta.dirname, '..');
const cargoTarget = path.join(root, 'src-tauri/target');
const bundleDir = path.join(cargoTarget, 'release/bundle');
const out = path.join(root, 'release');

rmSync(bundleDir, { recursive: true, force: true });
rmSync(out, { recursive: true, force: true });

const result = spawnSync('pnpm', ['tauri', 'build', '--bundles', bundles], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, CARGO_TARGET_DIR: cargoTarget },
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

cpSync(bundleDir, out, { recursive: true });
console.log(`Bundles copied to ${out}`);
