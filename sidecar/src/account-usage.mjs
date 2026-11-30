import { probeClaudeUsage } from './engines/claude.mjs';
import { probeCodexUsage } from './engines/codex.mjs';

const [provider, codexBinary] = process.argv.slice(2);
try {
  const cwd = process.cwd();
  const snapshot = provider === 'codex' ? await probeCodexUsage(codexBinary, cwd) : await probeClaudeUsage(cwd);
  console.log(JSON.stringify(snapshot));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
