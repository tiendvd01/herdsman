import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { readMeta, writeMeta } from '../src/eventlog.mjs';
import { Client, startSidecar, tmpDataDir } from './helpers.mjs';

function directory(t) {
  const dir = tmpDataDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('metadata classifies shared fixtures, absence and read I/O', (t) => {
  const dir = directory(t);
  const target = path.join(dir, 'meta.json');
  assert.equal(readMeta(dir), undefined);
  const cases = JSON.parse(fs.readFileSync(new URL('./fixtures/session-metadata/cases.json', import.meta.url)));
  for (const { valid, text } of cases) {
    fs.writeFileSync(target, text);
    if (valid) assert.deepEqual(readMeta(dir), JSON.parse(text));
    else assert.throws(() => readMeta(dir), { code: 'metadata_corrupt' });
  }
  fs.unlinkSync(target);
  fs.mkdirSync(target);
  assert.throws(() => readMeta(dir), { code: 'metadata_read' });
});

test('a crash before commit leaves the old snapshot and after commit leaves the new one', (t) => {
  const dir = directory(t);
  const moduleUrl = new URL('../src/eventlog.mjs', import.meta.url).href;
  const original = { engine_session_id: 'test', model: null };
  const next = { ...original, model: 'new-model' };
  for (const phase of ['before-write', 'partial-write', 'before-rename', 'after-rename']) {
    writeMeta(dir, original);
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', `
      import fs from 'node:fs';
      import { writeMeta } from ${JSON.stringify(moduleUrl)};
      const die = () => process.kill(process.pid, 'SIGKILL');
      const write = fs.writeFileSync;
      const rename = fs.renameSync;
      fs.writeFileSync = (file, text, options) => {
        if (${JSON.stringify(phase)} === 'before-write') die();
        if (${JSON.stringify(phase)} === 'partial-write') {
          write(file, text.slice(0, 8), options);
          die();
        }
        write(file, text, options);
      };
      fs.renameSync = (...args) => {
        if (${JSON.stringify(phase)} === 'before-rename') die();
        rename(...args);
        die();
      };
      writeMeta(${JSON.stringify(dir)}, ${JSON.stringify(next)});
    `]);
    assert.equal(child.signal, 'SIGKILL', String(child.stderr));
    assert.deepEqual(readMeta(dir), phase === 'after-rename' ? next : original);
  }
});

test('disk full, permission and rename errors preserve committed metadata', (t) => {
  const dir = directory(t);
  const original = { engine_session_id: 'test' };
  writeMeta(dir, original);
  for (const [method, code] of [['writeFileSync', 'ENOSPC'], ['writeFileSync', 'EACCES'], ['renameSync', 'EACCES']]) {
    const operation = fs[method];
    fs[method] = () => { throw Object.assign(new Error(code), { code }); };
    try {
      assert.throws(() => writeMeta(dir, { model: 'changed' }), { code: 'metadata_write' });
    } finally {
      fs[method] = operation;
    }
    assert.deepEqual(readMeta(dir), original);
    assert.deepEqual(fs.readdirSync(dir), ['meta.json']);
  }
});

test('a failed metadata command reports failure and blocks further prompts', async (t) => {
  const dataDir = directory(t);
  const preload = path.join(dataDir, 'inject.mjs');
  fs.writeFileSync(preload, `
    import fs from 'node:fs';
    const write = fs.writeFileSync;
    fs.writeFileSync = (file, text, options) => {
      if (String(file).endsWith('.tmp') && String(text).includes('"permission_mode": "accept_edits"')) {
        throw Object.assign(new Error('No space left'), { code: 'ENOSPC' });
      }
      return write(file, text, options);
    };
  `);
  const sidecar = await startSidecar({
    dataDir, env: { ...process.env, NODE_OPTIONS: `--import=${preload}` },
  });
  t.after(() => sidecar.stop());
  const client = await Client.connect(sidecar.sock);
  t.after(() => client.close());
  await client.hello();
  await client.subscribe();
  await client.waitFor((e) => e.type === 'engine_session');
  const sessionDir = path.join(dataDir, 'sessions', 's1');
  const previous = readMeta(sessionDir);
  client.send({ cmd: 'set_permission_mode', mode: 'accept_edits', req: 1 });
  const error = await client.waitFor((e) => e.req === 1);
  assert.equal(error.code, 'metadata_write');
  await client.waitFor((e) => e.type === 'status' && e.state === 'error');
  assert.deepEqual(readMeta(sessionDir), previous);
  const diagnostic = JSON.parse(fs.readFileSync(path.join(sessionDir, 'diagnostic-runtime_metadata_write_failed.json')));
  assert.deepEqual(Object.keys(diagnostic).sort(), ['timestamp_ms', 'value']);
  assert.equal(typeof diagnostic.value, 'number');
  client.send({ cmd: 'prompt', text: 'should be blocked', req: 2 });
  assert.equal((await client.waitFor((e) => e.req === 2)).code, 'metadata_write');
  assert.ok(!client.events.some((e) => e.type === 'permission_mode_changed' || e.type === 'user_message'));
});

test('startup reports damaged or missing metadata without opening another agent', (t) => {
  const dataDir = directory(t);
  const dir = path.join(dataDir, 'sessions', 's1');
  const meta = path.join(dir, 'meta.json');
  const launch = path.join(dir, 'mcp-servers.json');
  const entry = new URL('../src/index.mjs', import.meta.url);
  fs.mkdirSync(dir, { recursive: true });
  for (const [text, message] of [
    ['{"engine_session_id":', /metadata is damaged/],
    [undefined, /metadata is missing/],
    ['{"assigning_engine_id":true}', /session could not be verified/],
  ]) {
    fs.rmSync(meta, { force: true });
    if (text !== undefined) fs.writeFileSync(meta, text);
    fs.writeFileSync(launch, '{"example":{"env":{"TOKEN":"private-token"}}}', { mode: 0o600 });
    const result = spawnSync(process.execPath,
      [entry.pathname, '--session', 's1', '--cwd', dataDir, '--engine', 'echo', '--data-dir', dataDir,
        '--mcp-servers-file', launch, '--resume'],
      { encoding: 'utf8', timeout: 3000 });
    assert.equal(result.status, 74, result.stderr);
    assert.match(result.stderr, message);
    assert.equal(result.stderr.includes('private-token'), false);
    assert.equal(fs.existsSync(launch), false);
    assert.match(fs.readFileSync(path.join(dir, 'metadata-startup-error'), 'utf8'), message);
    assert.equal(fs.existsSync(path.join(dataDir, 'sock', 's1.sock')), false);
    if (text !== undefined) assert.equal(fs.readFileSync(meta, 'utf8'), text);
  }
});
