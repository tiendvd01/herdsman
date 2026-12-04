import { describe, expect, it } from 'vitest';
import rules from '../../sidecar/src/runtime-contract.json';
import { runtimeContract } from '../../sidecar/src/runtime-contract.mjs';
import fixtures from '../../sidecar/test/fixtures/runtime-contract.json';

const { eventDisposition, validCommand, validReply } = runtimeContract(rules);

describe('webview runtime contract', () => {
  it('agrees with the sidecar and desktop on the shared IPC fixtures', () => {
    for (const entry of fixtures.commands) expect(validCommand(entry.value)).toBe(entry.valid);
    for (const entry of fixtures.replies) expect(validReply(entry.value)).toBe(entry.valid);
    for (const entry of fixtures.events) expect(eventDisposition(entry.value)).toBe(entry.disposition);
  });
});
