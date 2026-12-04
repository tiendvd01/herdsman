import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import test from 'node:test';
import { EventLog } from '../src/eventlog.mjs';
import { recordDiagnostic } from '../src/diagnostics.mjs';
import { SocketServer, MAX_COMMAND_BYTES } from '../src/socket.mjs';

async function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rt03-'));
  const address = path.join(dir, 'sock');
  const log = new EventLog(dir);
  const server = new SocketServer(address, {
    log,
    info: () => ({}),
    diagnostic: (event, value) => recordDiagnostic(dir, event, value),
    onCommand: () => ({ type: 'ack' }),
  });
  await server.listen();
  t.after(() => {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return { address, log, server };
}

async function client(t, address) {
  const socket = net.createConnection(address);
  t.after(() => socket.destroy());
  await once(socket, 'connect');
  const lines = readline.createInterface({ input: socket })[Symbol.asyncIterator]();
  const send = (value) => socket.write(JSON.stringify(value) + '\n');
  const read = async () => {
    const { value, done } = await lines.next();
    assert.equal(done, false);
    return JSON.parse(value);
  };
  send({ cmd: 'hello', proto: 1 });
  assert.equal((await read()).type, 'hello');
  return { socket, send, read };
}

test('checks command bytes at the boundary, including fragmented UTF-8', { timeout: 15000 }, async (t) => {
  const { address } = await setup(t);
  const { socket, read } = await client(t, address);
  const prefix = '{"cmd":"ping","text":"';
  const suffix = 'é"}';
  socket.write(prefix);
  socket.write(Buffer.alloc(MAX_COMMAND_BYTES - Buffer.byteLength(prefix + suffix), 97));
  socket.write(Buffer.from([0xc3]));
  socket.write(Buffer.from([0xa9, 34, 125, 10]));
  assert.equal((await read()).type, 'ack');

  socket.on('error', () => {});
  const closed = new Promise((resolve) => socket.once('close', resolve));
  socket.write(Buffer.alloc(MAX_COMMAND_BYTES + 1, 97));
  await closed;
  const healthy = await client(t, address);
  healthy.send({ cmd: 'ping' });
  assert.equal((await healthy.read()).type, 'ack');
});

for (const count of [10_000, 100_000]) {
  test(`stalled replay is isolated and can reconnect after ${count} records`, { timeout: 20000 }, async (t) => {
    const { address, log, server } = await setup(t);
    const records = function* () {
      for (let seq = 1; seq <= count; seq++) {
        yield JSON.stringify({ seq, type: 'message', text: 'x'.repeat(1024) }) + '\n';
      }
    };
    const fd = fs.openSync(log.file, 'w');
    try {
      let batch = [];
      for (const record of records()) {
        batch.push(record);
        if (batch.length === 100) {
          fs.writeFileSync(fd, batch.join(''));
          batch = [];
        }
      }
    } finally {
      fs.closeSync(fd);
    }
    log.seq = count;

    const slow = await client(t, address);
    const peer = [...server.clients][0].sock;
    const dropped = once(peer, 'close');
    slow.socket.pause();
    slow.send({ cmd: 'subscribe', from_seq: 0 });

    const healthy = await client(t, address);
    healthy.send({ cmd: 'subscribe', from_seq: 0 });
    assert.equal((await healthy.read()).seq, 1);
    server.broadcast(log.append('status', { state: 'working' }));
    for (let seq = 2; seq <= count + 1; seq++) {
      assert.equal((await healthy.read()).seq, seq);
    }
    assert.deepEqual(await healthy.read(), { type: 'live', last_seq: count + 1 });
    server.broadcast(log.append('status', { state: 'idle' }));
    assert.equal((await healthy.read()).seq, count + 2);
    assert.equal(peer.destroyed, false);
    await dropped;

    const resumed = await client(t, address);
    const fromSeq = count / 2;
    const started = performance.now();
    resumed.send({ cmd: 'subscribe', from_seq: fromSeq });
    for (let seq = fromSeq + 1; seq <= count + 2; seq++) {
      assert.equal((await resumed.read()).seq, seq);
    }
    assert.deepEqual(await resumed.read(), { type: 'live', last_seq: count + 2 });
    t.diagnostic(`Reconnect to live after ${count} records: ${Math.round(performance.now() - started)} ms`);
  });
}

test('live backlog is capped per client', { timeout: 10000 }, async (t) => {
  const { address, log, server } = await setup(t);
  const slow = await client(t, address);
  slow.send({ cmd: 'subscribe', from_seq: 0 });
  assert.equal((await slow.read()).type, 'live');
  const peer = [...server.clients][0].sock;
  const dropped = once(peer, 'close');
  slow.socket.pause();
  const healthy = await client(t, address);
  healthy.send({ cmd: 'subscribe', from_seq: 0 });
  assert.equal((await healthy.read()).type, 'live');

  const text = 'x'.repeat(2 * 1024 * 1024);
  for (let seq = 1; seq <= 12; seq++) {
    server.broadcast(log.append('message', { text }));
    assert.ok(peer.writableLength <= 16 * 1024 * 1024 + 1);
    assert.equal((await healthy.read()).seq, seq);
  }
  assert.equal(peer.destroyed, true);
  await dropped;
  const sample = JSON.parse(fs.readFileSync(path.join(log.dir, 'diagnostic-runtime_backlog_disconnect.json'), 'utf8'));
  assert.deepEqual(Object.keys(sample).sort(), ['timestamp_ms', 'value']);
  assert.ok(sample.value > 16 * 1024 * 1024);
  const resumed = await client(t, address);
  resumed.send({ cmd: 'subscribe', from_seq: 10 });
  assert.equal((await resumed.read()).seq, 11);
  assert.equal((await resumed.read()).seq, 12);
  assert.equal((await resumed.read()).type, 'live');
});
