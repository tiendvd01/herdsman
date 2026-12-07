import { probeClaudeModels } from './engines/claude.mjs';

try {
  console.log(JSON.stringify(await probeClaudeModels(process.cwd())));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
