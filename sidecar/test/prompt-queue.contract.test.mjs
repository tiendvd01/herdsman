import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Client, startSidecar, tmpDataDir } from './helpers.mjs';

async function connect(sidecar) {
  const client = await Client.connect(sidecar.sock);
  await client.hello();
  await client.subscribe();
  return client;
}

async function command(client, cmd) {
  const req = randomUUID();
  client.send({ ...cmd, req });
  const reply = await client.waitFor((event) => event.req === req);
  assert.notEqual(reply.type, 'error', reply.message);
}

test('queue survives a client disconnect and dispatches uncancelled messages in separate turns', async () => {
  const sidecar = await startSidecar({ dataDir: tmpDataDir() });
  let client;
  try {
    client = await connect(sidecar);
    await command(client, { cmd: 'prompt', text: 'slow first' });
    const removed = randomUUID();
    const second = randomUUID();
    const third = randomUUID();
    for (const [id, text] of [[second, 'second'], [removed, 'removed'], [third, 'third'], [third, 'third']]) {
      await command(client, { cmd: 'queue_prompt', id, text });
    }
    await command(client, { cmd: 'cancel_queued_prompt', id: removed });
    client.close();
    client = await connect(sidecar);
    const last = await client.waitFor((event) => event.type === 'user_message' && event.text === 'third', 15000);
    const turns = client.events.filter((event) => event.seq <= last.seq && ['user_message', 'turn_end'].includes(event.type));
    assert.deepEqual(turns.map((event) => event.text ?? event.type), ['slow first', 'turn_end', 'second', 'turn_end', 'third']);
  } finally {
    client?.close();
    await sidecar.stop();
  }
});

test('Stop pauses queued messages and restart preserves them until resume', async () => {
  const dataDir = tmpDataDir();
  let sidecar = await startSidecar({ dataDir });
  let client;
  try {
    client = await connect(sidecar);
    await command(client, { cmd: 'prompt', text: 'slow first' });
    await command(client, { cmd: 'queue_prompt', id: randomUUID(), text: 'after restart' });
    await command(client, { cmd: 'interrupt' });
    await client.waitFor((event) => event.type === 'turn_end' && event.interrupted);
    assert.equal(client.events.some((event) => event.type === 'user_message' && event.text === 'after restart'), false);
    client.close();
    await sidecar.stop();
    sidecar = await startSidecar({ dataDir });
    client = await connect(sidecar);
    const restored = await client.waitFor((event) => event.type === 'prompt_queue' && event.reason === 'Session restarted.');
    assert.equal(restored.entries[0].text, 'after restart');
    await command(client, { cmd: 'resume_prompt_queue' });
    await client.waitFor((event) => event.type === 'user_message' && event.text === 'after restart');
  } finally {
    client?.close();
    await sidecar.stop();
  }
});

test('a restart never replays a dispatch with unconfirmed delivery', async () => {
  const dataDir = tmpDataDir();
  let sidecar = await startSidecar({ dataDir });
  let client;
  try {
    client = await connect(sidecar);
    await command(client, { cmd: 'prompt', text: 'slow first' });
    const id = randomUUID();
    await command(client, { cmd: 'queue_prompt', id, text: 'unconfirmed' });
    client.close();
    await sidecar.stop();

    // Simulate a process exit between saving the dispatch and recording engine acceptance.
    const file = path.join(dataDir, 'sessions', 's1', 'prompt-queue.json');
    const queue = JSON.parse(fs.readFileSync(file, 'utf8'));
    queue.entries[0].state = 'dispatching';
    fs.writeFileSync(file, JSON.stringify(queue));
    sidecar = await startSidecar({ dataDir });
    client = await connect(sidecar);
    const restored = await client.waitFor((event) => event.type === 'prompt_queue' && event.reason === 'Session restarted.');
    assert.equal(restored.entries[0].state, 'uncertain');
    client.send({ cmd: 'resume_prompt_queue', req: 1 });
    assert.equal((await client.waitFor((event) => event.req === 1)).code, 'agent_busy');
    await command(client, { cmd: 'cancel_queued_prompt', id });
    assert.equal(client.events.some((event) => event.type === 'user_message' && event.text === 'unconfirmed'), false);
  } finally {
    client?.close();
    await sidecar.stop();
  }
});
