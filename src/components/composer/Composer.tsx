import { TruncatedText } from '@/components/ui/truncated-text';
// Message box (FR-016): send, paste/attach images, slash commands, interrupt a turn; permission mode (FR-022a/b).
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Maximize2, Minimize2, Paperclip, Square, X } from 'lucide-react';
import { useIsMutating, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errCode, errMsg, type PromptQueueAction } from '@/lib/api';
import { createWorkspaceSession } from '@/lib/actions';
import { qk } from '@/lib/queries';
import { COMPOSER, effectiveComposerHeight } from '@/lib/layout';
import { useViewportHeight } from '@/lib/useLayoutWidths';
import { useUiStore } from '@/stores/useUiStore';
import { useSessionStore } from '@/stores/useSessionStore';
import type { PermissionMode, Session, SessionStatus, SlashCommandInfo } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { toast } from '@/components/ui/toast';
import { ImagePreview, ImageThumbnail, type ImageSelection } from '@/components/conversation/ImagePreview';
import { COLUMN, HistoryImage } from '@/components/conversation/MessageList';
import { ResizeHandle } from '@/components/layout/ResizeHandle';
import { Badge } from '@/components/ui/badge';
import { ModeSwitcher } from './ModeSwitcher';
import { ModelSwitcher, useModelList } from './ModelSwitcher';
import { findModel } from '@/lib/model';
import { ReasoningSwitcher } from './ReasoningSwitcher';
import { UsageIndicators } from './UsageIndicators';

interface SlashItem {
  /** Full command inserted into the message, e.g. `/herdsman-project:delivery`. */
  cmd: string;
  /** What the menu shows and matches, e.g. `/delivery`. Defaults to `cmd`. */
  label?: string;
  desc: string;
  hint?: string;
  source?: string;
}

/** Plugin Herdsman stages for project skills (src-tauri/src/project_skills.rs). */
const HERDSMAN_PLUGIN = 'herdsman-project';

/** Plugin namespace of `plugin:name`. Older agents send the name without a `plugin` field, so read it from the name. */
const namespaceOf = (c: SlashCommandInfo) => {
  if (c.plugin) return c.plugin;
  const cut = c.name.lastIndexOf(':');
  return cut > 0 ? c.name.slice(0, cut) : undefined;
};
const shortName = (c: SlashCommandInfo) => {
  const ns = namespaceOf(c);
  return ns ? c.name.slice(ns.length + 1) : c.name;
};

const CLEAR: SlashItem = { cmd: '/clear', desc: 'Start a new conversation', hint: '[name]' };

// Fallback when the engine can't report its commands (old agent, echo engine without support, error).
const SLASH: SlashItem[] = [
  { cmd: '/compact', desc: 'Compact context' },
  CLEAR,
  { cmd: '/review', desc: 'Review current changes' },
  { cmd: '/init', desc: 'Create CLAUDE.md for the project' },
];

export const commandsKey = (sessionId: string) => ['commands', sessionId] as const;

interface Img {
  name: string;
  media_type: string;
  data_b64: string;
  url: string;
}

async function toImg(f: File): Promise<Img> {
  const bytes = new Uint8Array(await f.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { name: f.name || 'image.png', media_type: f.type, data_b64: btoa(bin), url: URL.createObjectURL(f) };
}

// Unsent drafts survive switching conversations (in memory, per session).
interface Draft {
  text: string;
  images: Img[];
}

const drafts = new Map<string, Draft>();
const queuedDrafts = new Map<string, Draft & { id: string }>();
const submissions = new Map<string, Map<string, Draft & { warned?: boolean }>>();

function removeSubmission(sessionId: string, id: string) {
  const pending = submissions.get(sessionId);
  pending?.delete(id);
  if (pending?.size === 0) submissions.delete(sessionId);
}

export function Composer({
  session,
  status,
  mode,
  disabled,
  onNeedResume,
  agentName = 'Agent',
  firstPrompt,
}: {
  session: Session;
  status: SessionStatus;
  mode: PermissionMode;
  disabled?: boolean;
  onNeedResume?: () => Promise<void>;
  agentName?: string;
  firstPrompt?: boolean;
}) {
  const modelList = useModelList(session.id).data;
  const reportedModel = useSessionStore((s) => s.sessions[session.id]?.model);
  const model = (reportedModel === undefined ? session.model : reportedModel) ?? modelList?.current ?? modelList?.default_model;
  const contextWindow = findModel(model, modelList?.models)?.context_window ??
    (modelList && model === (modelList.current ?? modelList.default_model) ? modelList.context_window ?? undefined : undefined);
  const qc = useQueryClient();
  const [text, setText] = useState(() => drafts.get(session.id)?.text ?? '');
  const [images, setImages] = useState<Img[]>(() => drafts.get(session.id)?.images ?? []);
  const [preview, setPreview] = useState<ImageSelection | null>(null);
  const draftOwner = useRef(session.id);
  const [sending, setSending] = useState(false);
  const [stopping, setStopping] = useState(false);
  const sendInFlight = useRef(false);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashIdx, setSlashIdx] = useState(0);
  // Spec 012: taller editor for long prompts; UI-only, back to normal on session switch.
  const [expanded, setExpanded] = useState(false);
  // Spec 013: saved editor height (default 300px), clamped to what the window allows right now.
  const composerHeight = useUiStore((s) => s.composerHeight);
  const setComposerHeight = useUiStore((s) => s.setComposerHeight);
  const viewportHeight = useViewportHeight();
  const editorHeight = effectiveComposerHeight(composerHeight, viewportHeight);
  const editorMax = effectiveComposerHeight(COMPOSER.max, viewportHeight);
  const ta = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const working = status === 'working' || status === 'blocked';
  const queue = useSessionStore((state) => state.sessions[session.id]?.promptQueue);
  const queueOnSend = working || !!queue?.entries.length;
  const [queueUpdating, setQueueUpdating] = useState(false);
  const outcomes = useSessionStore((state) => state.sessions[session.id]?.submissions);
  const connectionClosed = useSessionStore((state) => state.sessions[session.id]?.closed);
  const pending = submissions.get(session.id);
  const draftPending = !connectionClosed && !!pending && [...pending].some(([id, draft]) => {
    const result = outcomes?.[id]?.status;
    return (!result || (result === 'unknown' && status !== 'error')) && draft.text === text && draft.images === images;
  });
  const changingReasoning = useIsMutating({ mutationKey: ['reasoning-effort', session.id] }) > 0;
  const typedSlash = text.startsWith('/') && !/\s/.test(text);
  const typedSkill = session.engine === 'codex' && text.startsWith('$') && !/\s/.test(text);
  const clearCommand = images.length === 0 && !/[\r\n]/.test(text)
    ? /^\/clear(?:\s+(.+))?$/.exec(text.trim())
    : null;
  useEffect(() => {
    setExpanded(false);
    if (draftOwner.current !== session.id) {
      draftOwner.current = session.id;
      const d = drafts.get(session.id);
      setText(d?.text ?? '');
      setImages(d?.images ?? []);
      setPreview(null);
    }
  }, [session.id]);
  useEffect(() => {
    if (draftOwner.current !== session.id) return; // state still belongs to the previous session
    if (text || images.length) drafts.set(session.id, { text, images });
    else drafts.delete(session.id);
  }, [session.id, text, images]);
  useEffect(() => {
    if (draftOwner.current !== session.id || !pending) return;
    for (const [id, draft] of pending) {
      const outcome = outcomes?.[id];
      if (outcome?.message && !draft.warned) {
        toast(outcome.message, 'error');
        draft.warned = true;
      }
      if (!connectionClosed && (!outcome || (outcome.status === 'unknown' && status !== 'error'))) continue;
      removeSubmission(session.id, id);
      if (outcome?.status === 'accepted' && text === draft.text && images === draft.images) {
        setText('');
        setImages([]);
        setExpanded(false);
      }
    }
  }, [connectionClosed, images, outcomes, pending, session.id, status, text]);
  // Engine-reported commands: built-ins plus the project's/user's skills and custom commands.
  const commands = useQuery({
    queryKey: commandsKey(session.id),
    queryFn: () => api.sessionListCommands(session.id),
    staleTime: 30_000,
    retry: (n, e) => errCode(e) !== 'unsupported' && n < 1,
  });
  const engineCommands = commands.data?.commands;
  const all: SlashItem[] = engineCommands?.length
    ? [
        ...engineCommands
          // Project/user skills first: they're what people come to the menu for.
          .filter((c) => c.name !== 'clear' || (session.engine === 'codex' && !c.builtin))
          .sort((a, b) => Number(a.builtin) - Number(b.builtin) || shortName(a).localeCompare(shortName(b)))
          .map((c) => ({
            cmd: (session.engine === 'codex' && !c.builtin ? '$' : '/') + c.name,
            label: namespaceOf(c) ? '/' + shortName(c) : undefined,
            // Claude prefixes plugin skill descriptions with "(plugin) "; the badge already says where it comes from.
            desc: namespaceOf(c) ? c.description.replace(`(${namespaceOf(c)}) `, '') : c.description,
            hint: c.argument_hint || undefined,
            source: namespaceOf(c) === HERDSMAN_PLUGIN ? 'Herdsman' : undefined,
          })),
        CLEAR,
      ]
    : SLASH;
  const menuShown = typedSlash || typedSkill || slashOpen;
  const { refetch: refetchCommands } = commands;
  // Pick up skills added mid-session when the menu opens (cached for 30s).
  useEffect(() => {
    if (menuShown) refetchCommands();
  }, [menuShown, refetchCommands]);
  const slash = typedSlash || typedSkill ? all.filter((s) => {
    const prefix = typedSlash && s.cmd.startsWith('$') ? '$' + text.slice(1) : text;
    return s.cmd.startsWith(prefix) || !!s.label?.startsWith(text);
  }) : slashOpen ? all : [];
  const slashListRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    slashListRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [slashIdx, slash.length]);

  async function send(compact = false) {
    const body = compact ? '/compact' : text.trim();
    if (!body || disabled || sendInFlight.current || (!compact && (draftPending || changingReasoning))) return;
    sendInFlight.current = true;
    setSending(true);
    let submissionId: string | undefined;
    try {
      if (clearCommand && !compact) {
        const next = await createWorkspaceSession(qc, session.workspace_id, session.engine, clearCommand[1]);
        drafts.delete(session.id);
        const ui = useUiStore.getState();
        if (ui.workspaceId === session.workspace_id && ui.sessionByWorkspace[session.workspace_id] === session.id) {
          ui.selectSession(session.workspace_id, next.id);
        }
      } else {
        if (onNeedResume) await onNeedResume();
        const attachments = compact ? [] : images.map(({ media_type, data_b64 }) => ({ media_type, data_b64 }));
        let tracked = false;
        const previousQueueDraft = queuedDrafts.get(session.id);
        const queueRetry = previousQueueDraft?.text === body && previousQueueDraft.images === images
          ? previousQueueDraft : undefined;
        if ((queueOnSend || queueRetry) && !compact && (body !== '/compact' || attachments.length)) {
          const id = queueRetry?.id ?? crypto.randomUUID();
          queuedDrafts.set(session.id, { text: body, images, id });
          await api.sessionPromptQueue(session.id, { kind: 'enqueue', message_id: id, text: body, images: attachments });
          queuedDrafts.delete(session.id);
        } else if (session.engine === 'codex' && (body !== '/compact' || attachments.length)) {
          submissionId = crypto.randomUUID();
          const waiting = submissions.get(session.id) ?? new Map();
          waiting.set(submissionId, { text, images });
          submissions.set(session.id, waiting);
          tracked = await api.sessionPrompt(session.id, body, attachments, submissionId);
          if (!tracked) removeSubmission(session.id, submissionId);
        } else {
          await api.sessionPrompt(session.id, body, attachments);
        }
        qc.invalidateQueries({ queryKey: qk.sessions(session.workspace_id) });
        qc.invalidateQueries({ queryKey: ['workspaces'] });
        if (tracked) return;
      }
      if (!compact && draftOwner.current === session.id) {
        setText('');
        setImages([]);
        setExpanded(false);
      }
    } catch (e) {
      const code = errCode(e);
      if (submissionId && code !== 'timeout' && code !== 'sidecar_closed') {
        removeSubmission(session.id, submissionId);
      }
      toast(errMsg(e), 'error');
    } finally {
      sendInFlight.current = false;
      setSending(false);
      ta.current?.focus();
    }
  }

  async function updateQueue(action: PromptQueueAction) {
    setQueueUpdating(true);
    try {
      if (onNeedResume) await onNeedResume();
      await api.sessionPromptQueue(session.id, action);
    } catch (error) {
      toast(errMsg(error), 'error');
    } finally {
      setQueueUpdating(false);
    }
  }

  function toggleExpanded() {
    setExpanded((x) => !x);
    ta.current?.focus();
  }

  async function interrupt() {
    if (disabled || stopping) return;
    setStopping(true);
    try {
      await api.sessionInterrupt(session.id);
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setStopping(false);
    }
  }

  async function addFiles(files: File[]) {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    for (const f of imgs) {
      const img = await toImg(f);
      setImages((cur) => [...cur, img]);
    }
  }

  function pickSlash(cmd: string) {
    setText(cmd + ' ');
    setSlashOpen(false);
    ta.current?.focus();
  }

  const placeholder = working
    ? `${agentName} is working — your message will be queued…`
    : firstPrompt
      ? 'First prompt for this workspace…'
      : `Message ${agentName}… type / for commands`;

  return (
    <div className={cn(COLUMN, 'flex flex-col gap-1.5 pb-6', expanded ? 'min-h-0 shrink' : 'shrink-0')}>
      {!!queue?.entries.length && (
        <section aria-label="Message queue" className="rounded-lg border border-border bg-surface px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <span role="status" className="text-xs font-medium text-content">
              {queue.entries.length} queued{queue.reason ? ' · Paused' : ''}
            </span>
            {queue.reason && (
              <Button size="sm" variant="outline"
                disabled={working || stopping || queueUpdating || queue.entries[0]?.state !== 'waiting'}
                onClick={() => void updateQueue({ kind: 'resume' })}>
                Resume queue
              </Button>
            )}
          </div>
          {queue.reason && <p className="mt-1 text-xs text-muted-foreground">{queue.reason}</p>}
          <ol className="mt-1 max-h-36 space-y-1 overflow-y-auto">
            {queue.entries.map((entry, index) => (
              <li key={entry.id} className="rounded border border-border px-2 py-1">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm text-content" title={entry.text}>{entry.text}</span>
                  {entry.state !== 'waiting' && (
                    <span className="text-xs text-muted-foreground">
                      {entry.state === 'dispatching' ? 'Sending…' : 'Delivery unconfirmed'}
                    </span>
                  )}
                  <Button size="sm" variant="ghost" disabled={entry.state === 'dispatching' || queueUpdating}
                    aria-label={`Remove queued message ${index + 1}`}
                    onClick={() => void updateQueue({ kind: 'cancel', message_id: entry.id })}>
                    <X aria-hidden="true" />
                  </Button>
                </div>
                {!!entry.attachments.length && (
                  <div className="flex flex-wrap gap-1">
                    {entry.attachments.map((image, imageIndex) => (
                      <HistoryImage key={image.attachment_id} sessionId={session.id} image={image}
                        label={`Queued message ${index + 1} image ${imageIndex + 1}`} onSelect={setPreview} />
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
      {slash.length ? (
        <div className="flex max-h-72 flex-col rounded-lg border border-border bg-surface p-1">
          <span className="shrink-0 px-2 py-1.5 text-xs font-medium text-muted-foreground">Commands</span>
          <div ref={slashListRef} role="listbox" aria-label="Slash commands" className="flex min-h-0 flex-col overflow-y-auto">
            {slash.map((s, i) => (
              <button
                type="button"
                role="option"
                aria-selected={i === slashIdx}
                key={s.cmd}
                title={s.label ? `${s.cmd}\n${s.desc}` : s.desc}
                className={cn('flex h-8 shrink-0 items-center gap-3 rounded px-2 text-left', i === slashIdx ? 'bg-accent' : 'hover:bg-accent')}
                onMouseMove={() => setSlashIdx(i)}
                onClick={() => pickSlash(s.cmd)}
              >
                <span className="shrink-0 font-mono text-xs">
                  {s.label ?? s.cmd}
                  {s.hint ? <span className="ml-1.5 text-muted-foreground">{s.hint}</span> : null}
                </span>
                {s.source ? <Badge variant="outline" className="shrink-0 px-1.5 py-0">{s.source}</Badge> : null}
                <TruncatedText className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{s.desc}</TruncatedText>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="relative flex min-h-0 flex-col gap-1 rounded-xl border border-input bg-surface p-2 focus-within:ring-2 focus-within:ring-ring">
        {expanded ? (
          <ResizeHandle
            orientation="horizontal"
            side="left"
            label="Resize editor"
            value={editorHeight}
            min={COMPOSER.min}
            max={editorMax}
            onChange={setComposerHeight}
            onReset={() => setComposerHeight(COMPOSER.def)}
          />
        ) : null}
        <UsageIndicators sessionId={session.id} contextWindow={contextWindow}
          onCompact={session.engine === 'claude' || session.engine === 'codex' ? () => void send(true) : undefined}
          compactDisabled={disabled || working || sending} />
        {images.length ? (
          <div className="flex flex-wrap gap-1.5">
            {images.map((img, i) => (
              <span key={img.url} className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface pr-0.5 text-xs transition-colors duration-150 hover:border-input hover:bg-accent motion-reduce:transition-none">
                <ImageThumbnail
                  src={img.url}
                  label={img.name}
                  caption={img.name}
                  className="h-full items-center gap-1.5 pl-1"
                  onSelect={setPreview}
                />
                <button
                  type="button"
                  className="flex size-6 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
                  onClick={() => setImages((c) => c.filter((_, j) => j !== i))}
                  aria-label={`Remove ${img.name}`}
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
        <ImagePreview image={preview} onClose={() => setPreview(null)} />
        <label htmlFor={`composer-${session.id}`} className="sr-only">
          Message the agent
        </label>
        <textarea
          id={`composer-${session.id}`}
          ref={ta}
          rows={2}
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value);
            setSlashIdx(0);
          }}
          onPaste={(e) => {
            const files = [...e.clipboardData.files];
            if (files.some((f) => f.type.startsWith('image/'))) {
              e.preventDefault();
              addFiles(files);
            }
          }}
          onKeyDown={(e) => {
            if (slash.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
              e.preventDefault();
              setSlashIdx((i) => (e.key === 'ArrowDown' ? Math.min(slash.length - 1, i + 1) : Math.max(0, i - 1)));
              return;
            }
            const completeCommand = (typedSlash && !clearCommand) || (typedSkill && !slash.some((s) => s.cmd === text));
            if (slash.length && (e.key === 'Tab' || (e.key === 'Enter' && completeCommand && !e.shiftKey && !e.nativeEvent.isComposing))) {
              e.preventDefault();
              pickSlash(slash[Math.min(slashIdx, slash.length - 1)].cmd);
              return;
            }
            if (e.key === 'Escape') {
              if (slash.length) {
                setSlashOpen(false);
                if (typedSlash || typedSkill) setText('');
              } else if (expanded) setExpanded(false);
              else if (working) interrupt();
              return;
            }
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={placeholder}
          className={cn(
            'block min-h-[40px] w-full resize-none overflow-x-hidden overflow-y-auto bg-transparent px-0.5 text-content placeholder:text-muted-foreground focus:outline-none',
            // Expanded: saved height (spec 013), but shrink when the pane is short so the toolbar stays on screen.
            expanded ? 'shrink' : 'max-h-60 field-sizing-content',
          )}
          style={expanded ? { height: editorHeight } : undefined}
        />
        <div className="@container/composer flex min-w-0 items-center gap-1">
          <div className="-my-1 -ml-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                addFiles([...(e.target.files ?? [])]);
                e.target.value = '';
              }}
            />
            <Tooltip content="Attach image (or paste with ⌘V)">
              <Button variant="ghost" size="icon-sm" className="shrink-0" aria-label="Attach image" onClick={() => fileRef.current?.click()} disabled={disabled}>
                <Paperclip />
              </Button>
            </Tooltip>
            <Tooltip content={expanded ? 'Collapse editor (Esc)' : 'Expand editor'}>
              <Button
                variant="ghost"
                size="icon-sm"
                className="shrink-0"
                aria-label={expanded ? 'Collapse editor' : 'Expand editor'}
                aria-pressed={expanded}
                onClick={toggleExpanded}
                disabled={disabled}
              >
                {expanded ? <Minimize2 /> : <Maximize2 />}
              </Button>
            </Tooltip>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Slash commands"
              aria-expanded={slash.length > 0}
              className={cn('shrink-0 font-mono text-sm font-normal', slashOpen && 'bg-accent')}
              onClick={() => setSlashOpen((o) => !o)}
            >
              /
            </Button>
            <span aria-hidden="true" className="mx-0.5 h-3.5 w-px shrink-0 bg-border @max-[34rem]/composer:hidden" />
            <ModeSwitcher session={session} mode={mode} />
            <ModelSwitcher session={session} disabled={disabled || !!onNeedResume} />
            {(session.engine === 'codex' || session.engine === 'claude') && <ReasoningSwitcher session={session} disabled={!!disabled || !!onNeedResume || working || sending || draftPending} />}
          </div>
          <Button
            size="icon-sm"
            className="shrink-0"
            variant={working ? 'destructive' : 'default'}
            onClick={working ? interrupt : () => void send()}
            disabled={disabled || (working ? stopping : !text.trim() || sending || draftPending || changingReasoning)}
            aria-label={working ? 'Stop' : queueOnSend ? 'Queue message' : 'Send'}
            title={working ? 'Stop' : queueOnSend ? 'Queue message' : 'Send'}
          >
            {working ? <Square aria-hidden="true" fill="currentColor" /> : <ArrowUp aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
