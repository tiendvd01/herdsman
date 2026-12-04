import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export function recordDiagnostic(dir, event, value = 0) {
  const target = path.join(dir, `diagnostic-${event}.json`);
  const staged = `${target}.${randomUUID()}.tmp`;
  try {
    fs.writeFileSync(staged, JSON.stringify({ timestamp_ms: Date.now(), value }), { flag: 'wx', mode: 0o600 });
    fs.renameSync(staged, target);
  } catch {
    try { fs.unlinkSync(staged); } catch {}
    console.error(`Session diagnostic: ${event}`);
  }
}
