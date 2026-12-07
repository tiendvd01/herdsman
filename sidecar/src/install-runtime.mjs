import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants, createReadStream } from 'node:fs';
import { access, mkdir, mkdtemp, readFile, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

const [provider, root, arch] = process.argv.slice(2);
const architecture = { aarch64: 'arm64', x86_64: 'x64' }[arch];
if (process.platform !== 'darwin' || !architecture || !['claude', 'codex'].includes(provider) || !root) {
  throw new Error('Automatic CLI downloads support macOS on Apple Silicon and Intel.');
}

const codexVersion = '0.172.0';
const claudeSdkVersion = '0.3.335';
const codexTarget = architecture === 'arm64' ? 'aarch64-apple-darwin' : 'x86_64-apple-darwin';
const claudePackage = `claude-agent-sdk-darwin-${architecture}`;
const codex = provider === 'codex';
const runtime = join(root, provider);
const executable = codex ? 'bin/codex' : 'claude';
const url = codex
  ? `https://releases.openai.com/codex/releases/${codexVersion}/codex-package-${codexTarget}.tar.gz`
  : `https://registry.npmjs.org/@anthropic-ai/${claudePackage}/-/${claudePackage}-${claudeSdkVersion}.tgz`;
const digest = codex ? {
  arm64: '0970016d48209a09c4039139629ed79b4a31c5e3d864e792c043419d98fa6466',
  x64: 'b5e94828f45171f13d81de2b96cae05c0b7e6a7f2f7d3c9d4e748be3d3906c02',
} : {
  arm64: 'pQZfxJhTjCH9u/pF4nAM2uxFUA2rmcUnZUR0hw3OlAg0EKxowRV4/RnnF4DnK9Ogw5DdAtPlcbQcpC43pDv/aQ==',
  x64: 'hT9iL4rbdmd0hMYCHWrnxQazjiutNOaaQKDx7OYw9gCKjStrCQj9Zz3WYxjO8KD0FzR86eZpRxzDYYMiJDp9zA==',
};

async function isExecutable(path) {
  try {
    await access(path, constants.X_OK);
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

async function install() {
  if (await isExecutable(join(runtime, executable))) return;

  await mkdir(root, { recursive: true, mode: 0o700 });
  const staging = await mkdtemp(join(root, '.download-'));
  const archive = join(staging, 'runtime.tgz');
  const extracted = join(staging, 'runtime');
  try {
    execFileSync('/usr/bin/curl', ['--fail', '--silent', '--show-error', '--location',
      '--proto', '=https', '--proto-redir', '=https', '--connect-timeout', '15', '--max-time', '300',
      '--output', archive, url], { stdio: ['ignore', 'ignore', 'pipe'] });
    const hash = createHash(codex ? 'sha256' : 'sha512');
    for await (const chunk of createReadStream(archive)) hash.update(chunk);
    if (hash.digest(codex ? 'hex' : 'base64') !== digest[architecture]) {
      throw new Error('Downloaded CLI failed checksum verification.');
    }
    await mkdir(extracted);
    const extractArgs = ['-xzf', archive, '-C', extracted];
    if (!codex) extractArgs.push('--strip-components', '1', 'package/claude');
    execFileSync('/usr/bin/tar', extractArgs);
    if (codex) {
      const manifest = JSON.parse(await readFile(join(extracted, 'codex-package.json'), 'utf8'));
      if (manifest.version !== codexVersion || manifest.target !== codexTarget || manifest.entrypoint !== executable) {
        throw new Error('Unexpected Codex package layout.');
      }
    }
    if (!await isExecutable(join(extracted, executable))) throw new Error('The download did not contain an executable CLI.');
    try {
      await rename(extracted, runtime);
    } catch (error) {
      if (!await isExecutable(join(runtime, executable))) throw error;
    }
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

try {
  await install();
} catch (error) {
  console.error(error.stderr?.toString().trim() || error.message);
  process.exitCode = 1;
}
