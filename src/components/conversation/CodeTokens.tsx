import type { CSSProperties } from 'react';
import type { CodeToken } from '@/lib/shiki';

/** One highlighted line; colours are the theme's `--syntax-*` variables (src/lib/codeTheme.ts). */
export function CodeTokens({ tokens }: { tokens: CodeToken[] }) {
  return tokens.map((token, position) => (
    <span key={position} className="shiki-token" style={token.style as CSSProperties | undefined}>{token.text}</span>
  ));
}
