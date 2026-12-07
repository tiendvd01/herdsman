import { usePathLabel } from '@/lib/homePath';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { openSearchPanel, search, searchKeymap } from '@codemirror/search';
import { useFindInView } from '@/lib/findInView';
import { renderedMatches } from '@/lib/renderedFind';
import { FindBar } from '@/components/ui/find-bar';
import { syntaxHighlighting } from '@codemirror/language';
import { codeHighlightStyle, languageForFile } from '@/lib/highlightCode';
import { Compartment, EditorState, Transaction } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
import { AlertCircle, Download, FileText, Save } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { TruncatedText } from '@/components/ui/truncated-text';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription } from '@/components/ui/empty';
import { Markdown } from '@/components/conversation/Markdown';
import { toast } from '@/components/ui/toast';
import { api, errMsg } from '@/lib/api';
import { isDirty, useFileStore, type FileTab } from '@/stores/useFileStore';
import { useQueryClient } from '@tanstack/react-query';
import { editorHover } from './editorHover';

function focusFileSearch(view: EditorView) {
  openSearchPanel(view);
  view.dom.querySelector<HTMLInputElement>('.cm-search input[name="search"]')?.focus();
}

export function FileEditor({ file, workspaceId }: { file: FileTab; workspaceId?: string }) {
  const pathLabel = usePathLabel();
  const preview = useFileStore((state) => state.previews[file.id]);
  const [downloading, setDownloading] = useState(false);
  const [hoverStatus, setHoverStatus] = useState<string | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const qc = useQueryClient();
  const save = useRef<() => void>(() => {});
  save.current = () => {
    void useFileStore.getState().save(file.id)
      .then(() => {
        void qc.invalidateQueries({ queryKey: ['files'] });
        void qc.invalidateQueries({ queryKey: ['diff'] });
      })
      .catch((error) => toast(errMsg(error), 'error'));
  };
  const ready = !!file.document;
  const writable = !!file.document?.writable;
  const hoverWorkspaceId = file.path.startsWith('/') ? workspaceId : file.workspaceId;
  const canPreview = ready && /\.(md|markdown)$/i.test(file.path);
  const showingPreview = canPreview && !!preview;
  const previewContent = useRef<HTMLDivElement>(null);
  const findInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const [matches, setMatches] = useState<Range[]>([]);
  const [matchIndex, setMatchIndex] = useState(0);
  const findScope = useFindInView<HTMLElement>(() => {
    if (showingPreview) {
      setQuery((current) => current ?? '');
      findInput.current?.focus();
      findInput.current?.select();
    } else if (editor.current) {
      focusFileSearch(editor.current);
    }
  });
  const text = file.draft ?? file.document?.text ?? '';
  const needle = query?.trim();

  useLayoutEffect(() => {
    const viewport = previewContent.current;
    setMatches(viewport && text && needle ? renderedMatches(viewport, needle) : []);
    setMatchIndex(0);
  }, [showingPreview, text, needle]);

  const activeMatch = matches[matchIndex];
  useLayoutEffect(() => {
    const viewport = previewContent.current;
    if (!viewport || query === null || !activeMatch || !viewport.contains(activeMatch.startContainer)) return;
    const bounds = activeMatch.getBoundingClientRect?.();
    const frame = viewport.getBoundingClientRect();
    if (bounds?.height && (bounds.top < frame.top || bounds.bottom > frame.bottom)) {
      viewport.scrollTop += bounds.top - frame.top - viewport.clientHeight / 2;
    }
    if (typeof Highlight === 'undefined' || !CSS.highlights) return;
    const name = 'markdown-find';
    const highlight = CSS.highlights.get(name) ?? new Highlight();
    highlight.add(activeMatch);
    CSS.highlights.set(name, highlight);
    return () => { highlight.delete(activeMatch); };
  }, [activeMatch, query, showingPreview]);

  const diskText = file.document?.text ?? '';
  const lineEnding = diskText.includes('\r\n') && !diskText.replaceAll('\r\n', '').includes('\n') ? '\r\n' : '\n';

  async function download() {
    setDownloading(true);
    try {
      const scope = file.workspaceId ? [file.workspaceId] as const : [] as const;
      await api.projectMarkdownDownload(file.projectId, file.path, text, ...scope);
    } catch (error) {
      toast(errMsg(error), 'error');
    } finally {
      setDownloading(false);
    }
  }

  useEffect(() => {
    const refresh = () => useFileStore.getState().refresh(file.id);
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [file.id]);

  useEffect(() => {
    if (!host.current || !ready) return;
    const initial = useFileStore.getState().tabs.find((item) => item.id === file.id)?.draft ?? text;
    const hover = /\.(?:[cm]?[jt]s|[jt]sx)$/i.test(file.path)
      ? editorHover(file.projectId, hoverWorkspaceId, file.path, initial, setHoverStatus)
      : undefined;
    const language = new Compartment();
    const state = EditorState.create({
      doc: initial,
      extensions: [
        EditorState.lineSeparator.of(lineEnding),
        EditorState.readOnly.of(!writable),
        EditorView.editable.of(writable),
        EditorView.contentAttributes.of({ 'aria-label': 'File contents', spellcheck: 'false' }),
        lineNumbers(), highlightActiveLine(), highlightActiveLineGutter(),
        search({ top: true }), history(), language.of([]), syntaxHighlighting(codeHighlightStyle), hover?.extensions ?? [],
        keymap.of([{ key: 'Mod-s', run: () => { if (writable) save.current(); return true; } }, ...searchKeymap.filter(({ key }) => !key?.includes('Mod-g')), ...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !update.transactions.some((transaction) => transaction.annotation(Transaction.remote))) {
            useFileStore.getState().edit(file.id, update.state.sliceDoc());
          }
        }),
        EditorView.theme({
          '&': { height: '100%', color: 'var(--foreground)', background: 'var(--background)' },
          '.cm-scroller': { fontFamily: 'var(--font-mono)', fontSize: 'var(--code-content-size)', overflow: 'auto' },
          '.cm-gutters': { color: 'var(--muted-foreground)', background: 'var(--background)', borderColor: 'var(--border)' },
          '.cm-activeLine, .cm-activeLineGutter': { background: 'var(--muted)' },
          '.cm-content': { padding: '8px 0', caretColor: 'var(--foreground)' },
          '.cm-line': { padding: '0 12px' },
          '.cm-panels': { background: 'var(--surface)', color: 'var(--foreground)' },
          '.cm-panels-top': { borderBottomColor: 'var(--border)' },
          '.cm-panel.cm-search .cm-button, .cm-panel.cm-search .cm-textfield': {
            color: 'var(--foreground)', background: 'var(--background)', borderColor: 'var(--border)',
          },
          '.cm-cursor': { borderLeftColor: 'var(--foreground)' },
          '&.cm-focused': { outline: 'none' },
        }),
      ],
    });
    const view = new EditorView({ parent: host.current, state });
    editor.current = view;
    let disposed = false;
    void languageForFile(file.path).then((support) => {
      if (!disposed) view.dispatch({ effects: language.reconfigure(support ?? []) });
    }).catch(() => {});
    return () => {
      disposed = true;
      hover?.dispose();
      editor.current = null;
      view.destroy();
    };
  }, [file.id, file.path, file.projectId, hoverWorkspaceId, lineEnding, ready, writable]);

  useEffect(() => {
    const view = editor.current;
    if (!view || view.state.sliceDoc() === text) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: view.state.toText(text) },
      annotations: [Transaction.remote.of(true), Transaction.addToHistory.of(false)],
    });
  }, [text]);

  useEffect(() => {
    const view = editor.current;
    if (!view || !file.position) return;
    const line = view.state.doc.line(Math.min(file.position.line, view.state.doc.lines));
    const anchor = Math.min(line.to, line.from + (file.position.column ?? 1) - 1);
    view.dispatch({ selection: { anchor }, effects: EditorView.scrollIntoView(anchor, { y: 'center' }) });
  }, [file.id, file.position, ready, writable, workspaceId]);

  return (
    <section ref={findScope} data-find-in-view={ready ? '' : undefined} className="flex min-h-0 flex-1 flex-col" aria-label={file.name}>
      <div className="flex min-h-11 shrink-0 items-center gap-2 border-b border-border bg-surface px-3 text-xs">
        <FileText className="size-4 shrink-0 text-muted-foreground" />
        <TruncatedText className="min-w-0 flex-1 truncate text-muted-foreground">{pathLabel(file.path)}</TruncatedText>
        {hoverStatus && <Badge variant="outline" role="status" title={hoverStatus}>
          {hoverStatus === 'Starting type hover…' ? hoverStatus : 'Type hover unavailable'}
        </Badge>}
        {ready && !writable ? <Badge variant="outline">Read-only</Badge> : null}
        {canPreview ? (
          <Button size="xs" variant="outline" onClick={() => {
            setQuery(null);
            useFileStore.getState().setPreview(file.id, !preview);
          }}>
            {showingPreview ? 'Source' : 'Preview'}
          </Button>
        ) : null}
        {showingPreview ? (
          <Button size="xs" variant="outline" disabled={downloading} onClick={() => void download()}>
            {downloading ? <Spinner label="Downloading" /> : <Download data-icon="inline-start" />}
            Download
          </Button>
        ) : null}
        {writable ? (
          <Button size="xs" variant="outline" disabled={!isDirty(file) || file.saving} onClick={() => save.current()}>
            {file.saving ? <Spinner label="Saving" /> : <Save data-icon="inline-start" />}
            {file.saving ? 'Saving…' : 'Save'}
          </Button>
        ) : null}
      </div>
      {file.loadError ? <div className="p-3"><Alert variant="destructive"><AlertCircle /><AlertDescription>{file.loadError}</AlertDescription></Alert></div> : null}
      {!ready && !file.loadError ? <p role="status" className="flex items-center gap-2 p-4 text-sm text-muted-foreground"><Spinner label="Loading" className="text-muted-foreground" />Loading file…</p> : null}
      <div ref={host} hidden={showingPreview} className="min-h-0 flex-1" />
      {showingPreview && query !== null ? (
        <FindBar input={findInput} label="Find in preview" query={query}
          status={matches.length ? `${matchIndex + 1} of ${matches.length}` : needle ? 'No matches' : ''}
          canNavigate={matches.length > 0} onChange={setQuery}
          onMove={(direction) => setMatchIndex((index) => (index + direction + matches.length) % matches.length)}
          onClose={() => {
            setQuery(null);
            previewContent.current?.focus();
          }} />
      ) : null}
      {showingPreview ? (
        <div ref={previewContent} className="min-h-0 flex-1 overflow-auto p-4" role="region" aria-label="Markdown preview" tabIndex={0}>
          {text ? <Markdown text={text} /> : <Empty><EmptyDescription>This file is empty.</EmptyDescription></Empty>}
        </div>
      ) : null}
    </section>
  );
}
