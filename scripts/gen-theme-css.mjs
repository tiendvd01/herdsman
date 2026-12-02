// Spec 016: writes src/styles/theme-roles.css (Tailwind `@theme inline` colour block) from src/theme/roles.ts.
// Node >= 24 runs the .ts directly. `--check` only verifies the file is up to date (exit 1 if not).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { themeRolesCss } from '../src/theme/roles.ts';
import { cssVars, resolveTheme } from '../src/theme/resolve.ts';
import { parseThemeFile } from '../src/theme/schema.ts';

const out = fileURLToPath(new URL('../src/styles/theme-roles.css', import.meta.url));
const defaults = [['light', ':root'], ['dark', '.dark']].map(([id, selector]) => {
  const filename = id + '.json';
  const raw = readFileSync(new URL('../src/theme/builtin/' + filename, import.meta.url), 'utf8');
  const parsed = parseThemeFile(filename, raw, 'builtin');
  if (!parsed.ok) throw new Error(parsed.error.message);
  const entries = Object.entries(cssVars(resolveTheme(parsed.theme)));
  return [selector + ' {', ...entries.map(([name, value]) => '  ' + name + ': ' + value + ';'), '}'].join('\n');
});
const css = themeRolesCss() + '\n' + defaults.join('\n\n') + '\n';
if (process.argv.includes('--check')) {
  let cur = '';
  try { cur = readFileSync(out, 'utf8'); } catch {}
  if (cur !== css) { console.error('src/styles/theme-roles.css is stale — run `pnpm theme:gen`'); process.exit(1); }
} else {
  writeFileSync(out, css);
  console.log('wrote src/styles/theme-roles.css');
}
