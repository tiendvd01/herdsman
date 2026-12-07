// Syntax colours for read-only code (conversation code blocks and diffs) through Shiki (TextMate grammars).
// Token colours are the app theme's `--syntax-*` CSS variables (src/lib/codeTheme.ts), so switching the app theme
// recolours code without re-highlighting.
import { bundledLanguagesInfo, createHighlighter, type BundledLanguage, type BundledTheme, type HighlighterGeneric } from 'shiki';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { appCodeTheme, codeTokenColor } from '@/lib/codeTheme';

export type CodeToken = { text: string; style?: Record<string, string> };

const aliases = new Map<string, BundledLanguage>();
for (const info of bundledLanguagesInfo) {
  for (const name of [info.id, ...(info.aliases ?? [])]) aliases.set(name.toLowerCase(), info.id as BundledLanguage);
}
const byFilename: Record<string, BundledLanguage> = {
  dockerfile: 'docker', makefile: 'make', 'cmakelists.txt': 'cmake', gemfile: 'ruby', rakefile: 'ruby',
};
const byExtension: Record<string, BundledLanguage> = { mjs: 'javascript', cjs: 'javascript', mts: 'typescript', cts: 'typescript', h: 'c', hpp: 'cpp', yml: 'yaml', zsh: 'shellscript', sh: 'shellscript' };

/** Shiki language for a fenced block name (`ts`, `C++`, `shell`…); undefined when unknown. */
export function languageForName(name: string): BundledLanguage | undefined {
  const key = name.trim().toLowerCase();
  return aliases.get(key) ?? aliases.get(key.replace(/\+\+/g, 'pp'));
}

/** Shiki language for a file path; undefined when unknown. */
export function languageForPath(path: string): BundledLanguage | undefined {
  const name = (path.split(/[\\/]/).pop() ?? path).toLowerCase();
  if (byFilename[name]) return byFilename[name];
  const ext = name.includes('.') ? name.split('.').pop()! : '';
  return byExtension[ext] ?? (ext ? aliases.get(ext) : undefined);
}

let highlighter: Promise<HighlighterGeneric<BundledLanguage, BundledTheme>> | undefined;
export const getHighlighter = () => (highlighter ??= createHighlighter({ themes: [appCodeTheme], langs: [], engine: createJavaScriptRegexEngine({ forgiving: true }) }));

/** Tokens per line, or undefined when the language is unknown. */
export async function highlightTokens(code: string, lang: BundledLanguage | undefined): Promise<CodeToken[][] | undefined> {
  if (!lang) return;
  const h = await getHighlighter();
  if (!h.getLoadedLanguages().includes(lang)) await h.loadLanguage(lang);
  // The first line of a new grammar compiles its regexes; the default 500 ms limit can cut it short.
  return h.codeToTokens(code, { lang, theme: appCodeTheme.name as BundledTheme, tokenizeTimeLimit: 2000 }).tokens.map((line) =>
    line.map((token) => {
      const style: Record<string, string> = {};
      const color = codeTokenColor(token.color);
      if (color) style.color = color;
      const fs = token.fontStyle ?? 0;
      if (fs > 0) {
        if (fs & 1) style.fontStyle = 'italic';
        if (fs & 2) style.fontWeight = 'bold';
        if (fs & 4) style.textDecoration = 'underline';
      }
      return { text: token.content, style };
    }));
}
