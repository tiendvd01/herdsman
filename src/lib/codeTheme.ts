// Syntax colours come from the app theme: each role below is a `syntax_*` colour in src/theme/roles.ts, exposed as
// `--syntax-<name>`. Editors (CodeMirror) tag tokens with `.syntax-<name>` classes (see globals.css); read-only code
// (Shiki) uses a TextMate theme whose colours are those same CSS variables, so switching theme recolours everything.
import { HighlightStyle } from '@codemirror/language';
import { tags as t, type Tag } from '@lezer/highlight';
import type { ThemeRegistration } from 'shiki';

const ROLES: [name: string, tags: Tag[], scopes: string[]][] = [
  ['keyword', [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword, t.modifier, t.self], ['keyword', 'storage', 'variable.language']],
  ['operator', [t.operator, t.derefOperator, t.arithmeticOperator, t.logicOperator, t.compareOperator], ['keyword.operator']],
  ['type', [t.typeName, t.className, t.namespace], ['entity.name.type', 'entity.name.class', 'entity.name.namespace', 'support.type', 'support.class', 'entity.other.inherited-class']],
  ['function', [t.function(t.variableName), t.function(t.propertyName), t.macroName], ['entity.name.function', 'support.function', 'meta.function-call']],
  ['property', [t.propertyName], ['variable.other.property', 'variable.other.object.property', 'meta.object-literal.key', 'support.type.property-name']],
  ['variable', [t.definition(t.variableName), t.special(t.variableName)], ['variable', 'variable.parameter']],
  ['number', [t.number, t.bool, t.atom, t.null, t.constant(t.name)], ['constant', 'constant.numeric', 'constant.language', 'constant.other', 'support.constant']],
  ['string', [t.string, t.special(t.string), t.monospace, t.character], ['string', 'markup.inline.raw', 'markup.raw']],
  ['regexp', [t.regexp], ['string.regexp']],
  ['escape', [t.escape], ['constant.character.escape']],
  ['comment', [t.comment, t.lineComment, t.blockComment, t.docComment], ['comment', 'punctuation.definition.comment']],
  ['heading', [t.heading], ['markup.heading', 'entity.name.section']],
  ['tag', [t.tagName], ['entity.name.tag']],
  ['attribute', [t.attributeName], ['entity.other.attribute-name']],
  ['link', [t.link, t.url], ['markup.underline.link']],
  ['meta', [t.meta, t.processingInstruction, t.annotation], ['meta.preprocessor', 'meta.decorator', 'entity.name.function.decorator']],
  ['inserted', [t.inserted], ['markup.inserted']],
  ['deleted', [t.deleted], ['markup.deleted']],
];

/** CodeMirror highlight style: classes only, colours come from `--syntax-*` (globals.css). */
export const codeHighlightStyle = HighlightStyle.define([
  ...ROLES.map(([name, tags]) => ({ tag: tags, class: `syntax-${name}` })),
  { tag: t.emphasis, class: 'italic' },
  { tag: t.strong, class: 'font-bold' },
]);

// Shiki mishandles many `var(...)` colours in one theme, so the theme uses placeholder hex colours that
// `codeTokenColor` maps back to the CSS variables.
const VARS = ['var(--foreground)', ...ROLES.map(([name]) => `var(--syntax-${name})`)];
const placeholder = (i: number) => `#0001${i.toString(16).padStart(2, "0")}`;
const BY_PLACEHOLDER = new Map(VARS.map((v, i) => [placeholder(i), v]));

/** CSS colour for a Shiki token colour from `appCodeTheme`. */
export const codeTokenColor = (color: string | undefined) => (color ? BY_PLACEHOLDER.get(color.toLowerCase()) : undefined);

/** Shiki theme for the app theme's `--syntax-*` colours (through `codeTokenColor`). */
export const appCodeTheme: ThemeRegistration = {
  name: 'herdsman',
  type: 'dark',
  fg: placeholder(0),
  bg: placeholder(0),
  settings: [
    { settings: { foreground: placeholder(0) } },
    ...ROLES.map(([, , scopes], i) => ({ scope: scopes, settings: { foreground: placeholder(i + 1) } })),
    { scope: ['comment'], settings: { fontStyle: 'italic' } },
    { scope: ['markup.heading'], settings: { fontStyle: 'bold' } },
    { scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
    { scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
  ],
};
