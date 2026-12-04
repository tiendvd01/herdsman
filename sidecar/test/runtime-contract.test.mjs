import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { runtimeContract } from '../src/runtime-contract.mjs';
import { Client, startSidecar, tmpDataDir } from './helpers.mjs';

const rules = JSON.parse(fs.readFileSync(new URL('../src/runtime-contract.json', import.meta.url), 'utf8'));
const fixtures = JSON.parse(fs.readFileSync(new URL('./fixtures/runtime-contract.json', import.meta.url), 'utf8'));
const { eventDisposition, validCommand, validReply } = runtimeContract(rules);

test('Node accepts the shared runtime IPC contract fixtures', () => {
  for (const entry of fixtures.commands) assert.equal(validCommand(entry.value), entry.valid, JSON.stringify(entry.value));
  for (const entry of fixtures.replies) assert.equal(validReply(entry.value), entry.valid, JSON.stringify(entry.value));
  for (const entry of fixtures.events) assert.equal(eventDisposition(entry.value), entry.disposition, JSON.stringify(entry.value));
});

test('runtime validator accepts live and replayed Echo updates', async (t) => {
  const dataDir = tmpDataDir();
  const sidecar = await startSidecar({ dataDir });
  t.after(async () => {
    await sidecar.stop();
    fs.rmSync(dataDir, { recursive: true, force: true });
  });
  const client = await Client.connect(sidecar.sock);
  t.after(() => client.close());
  assert.equal(validReply(await client.hello()), true);
  assert.equal(validReply(await client.subscribe()), true);
  client.send({ cmd: 'prompt', text: 'Check re-playable output' });
  const completed = await client.waitFor((event) => event.type === 'turn_end');
  client.close();
  const recovered = await Client.connect(sidecar.sock);
  t.after(() => recovered.close());
  await recovered.hello();
  await recovered.subscribe();
  assert.deepEqual(recovered.events.find((event) => event.seq === completed.seq), completed);
  for (const { events } of [client, recovered]) {
    for (const event of events.filter((event) => Object.hasOwn(event, 'seq'))) {
      assert.equal(eventDisposition(event), 'known', JSON.stringify(event));
    }
  }
});
