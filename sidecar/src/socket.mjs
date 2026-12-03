// Server Unix socket NDJSON theo contracts/sidecar-socket.md.
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { setImmediate } from 'node:timers/promises';

export const PROTO = 1;
export const MAX_COMMAND_BYTES = 32 * 1024 * 1024;
const MAX_PENDING_BYTES = 16 * 1024 * 1024 + 1;
const DRAIN_TIMEOUT_MS = 5_000;
const MAX_IN_FLIGHT_COMMANDS = 8;

export class SocketServer {
  /**
   * @param {string} sockPath
   * @param {{log: import('./eventlog.mjs').EventLog, info: () => object, onCommand: (cmd: object) => Promise<object|void>|object|void}} opts
   */
  constructor(sockPath, { log, info, onCommand }) {
    this.sockPath = sockPath;
    this.log = log;
    this.info = info;
    this.onCommand = onCommand;
    this.clients = new Set();
  }

  listen() {
    fs.mkdirSync(path.dirname(this.sockPath), { recursive: true });
    try {
      fs.unlinkSync(this.sockPath);
    } catch {
      // chưa có file socket cũ
    }
    this.server = net.createServer((sock) => this.#accept(sock));
    return new Promise((resolve, reject) => {
      this.server.once('error', reject);
      this.server.listen(this.sockPath, () => resolve());
    });
  }

  close() {
    for (const c of this.clients) c.sock.destroy();
    this.server?.close();
    try {
      fs.unlinkSync(this.sockPath);
    } catch {
      // đã xoá
    }
  }

  /** Gửi event cho mọi client đã subscribe (live). */
  broadcast(event) {
    if (event.type === 'turn_usage') this.turnUsage = event;
    if (event.type === 'turn_end' ||
        (event.type === 'status' && !['working', 'blocked'].includes(event.state))) {
      this.turnUsage = undefined;
    }
    const frame = Buffer.from(JSON.stringify(event) + '\n');
    for (const c of this.clients) if (c.live) this.#send(c, frame);
  }

  #send(client, frame) {
    const { sock } = client;
    if (sock.destroyed || sock.writableEnded) return false;
    if (sock.writableLength + frame.length > MAX_PENDING_BYTES) {
      sock.destroy();
      return false;
    }
    const flushed = sock.write(frame);
    if (!flushed && !client.drainTimer) {
      client.drainTimer = setTimeout(() => sock.destroy(), DRAIN_TIMEOUT_MS);
    }
    return flushed;
  }

  #accept(sock) {
    const client = { sock, live: false, hello: false, active: 0 };
    this.clients.add(client);
    let buffer = Buffer.alloc(0);
    let size = 0;
    sock.on('data', (chunk) => {
      let start = 0;
      while (start < chunk.length && !sock.destroyed && !sock.writableEnded) {
        const newline = chunk.indexOf(10, start);
        const end = newline === -1 ? chunk.length : newline;
        const needed = size + end - start;
        if (needed > MAX_COMMAND_BYTES) {
          sock.destroy();
          return;
        }
        if (newline === -1 || size > 0) {
          if (needed > buffer.length) {
            const next = Buffer.allocUnsafe(Math.min(MAX_COMMAND_BYTES, Math.max(needed, buffer.length * 2)));
            buffer.copy(next, 0, 0, size);
            buffer = next;
          }
          chunk.copy(buffer, size, start, end);
          size = needed;
          if (newline === -1) return;
        }
        const line = (size ? buffer.subarray(0, size) : chunk.subarray(start, end)).toString('utf8').trim();
        buffer = Buffer.alloc(0);
        size = 0;
        start = end + 1;
        if (!line) continue;
        if (client.active >= MAX_IN_FLIGHT_COMMANDS) {
          sock.destroy();
          return;
        }
        client.active++;
        this.#handle(client, line)
          .catch(() => sock.destroy())
          .finally(() => client.active--);
      }
    });
    const clearDrainTimer = () => {
      clearTimeout(client.drainTimer);
      client.drainTimer = undefined;
    };
    sock.on('drain', clearDrainTimer);
    sock.on('close', () => {
      clearDrainTimer();
      this.clients.delete(client);
    });
    sock.on('error', () => sock.destroy());
  }

  async #handle(client, line) {
    const send = (obj) => this.#send(client, Buffer.from(JSON.stringify(obj) + '\n'));
    let cmd;
    try {
      cmd = JSON.parse(line);
      if (!cmd || typeof cmd !== 'object' || Array.isArray(cmd)) throw new Error();
    } catch {
      return send({ type: 'error', code: 'bad_json' });
    }
    const reqId = cmd.req;
    const reply = (obj) => send(reqId === undefined ? obj : { ...obj, req: reqId });

    if (cmd.cmd === 'hello') {
      if (cmd.proto !== PROTO) {
        reply({ type: 'error', code: 'proto_mismatch', expected: PROTO });
        client.sock.end();
        return;
      }
      client.hello = true;
      return reply({ type: 'hello', proto: PROTO, last_seq: this.log.seq, ...this.info() });
    }
    if (!client.hello) return reply({ type: 'error', code: 'hello_required' });

    if (cmd.cmd === 'subscribe') {
      if (client.replaying) return reply({ type: 'error', code: 'replay_in_progress' });
      client.live = false;
      client.replaying = true;
      const abort = new AbortController();
      const onClose = () => abort.abort();
      client.sock.once('close', onClose);
      let cursor = Number(cmd.from_seq) || 0;
      let count = 0;
      try {
        for (const ev of this.log.readFrom(cursor)) {
          if (client.sock.destroyed) return;
          const flushed = send(ev);
          cursor = ev.seq;
          if (client.sock.destroyed) return;
          if (!flushed) await once(client.sock, 'drain', { signal: abort.signal });
          if (++count % 100 === 0) await setImmediate();
        }
        if (client.sock.destroyed) return;
        // The reader checks EOF again after yielding, and no event can be appended
        // between its final EOF check and this synchronous switch to live.
        if (this.turnUsage) send(this.turnUsage);
        client.live = true;
        return reply({ type: 'live', last_seq: this.log.seq });
      } catch (error) {
        if (!client.sock.destroyed) {
          reply({
            type: 'error', replay: true, code: error.code || 'eventlog_read',
            message: error.message, last_seq: cursor,
          });
        }
      } finally {
        client.replaying = false;
        client.sock.off('close', onClose);
      }
      return;
    }

    try {
      const res = await this.onCommand(cmd);
      reply(res && res.type ? res : { type: 'ack' });
    } catch (err) {
      reply({ type: 'error', code: err.code || 'failed', message: String(err.message || err) });
    }
  }
}
