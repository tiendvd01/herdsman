import { TruncatedText } from '@/components/ui/truncated-text';
// Message box: send, paste/attach images, slash commands, interrupt a turn; permission mode.
import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { ArrowUp, FileIcon, Gauge, ImageIcon, Maximize2, Minimize2, Paperclip, Square, X } from 'lucide-react';
import { create } from 'zustand';
import { skipToken, useIsMutating, useQuery, useQueryClient } from '@tanstack/react-query';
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
import { ImagePreview, type ImageSelection } from '@/components/conversation/ImagePreview';
import { Markdown } from '@/components/conversation/Markdown';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { COLUMN } from '@/components/conversation/MessageList';
import { ResizeHandle } from '@/components/layout/ResizeHandle';
import {
  Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription,
  AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger,
} from '@/components/ui/attachment';
import { Badge } from '@/components/ui/badge';
import { ModeSwitcher } from './ModeSwitcher';
import { ModelSwitcher, useModelList } from './ModelSwitcher';
import { findModel } from '@/lib/model';
import { ReasoningSwitcher } from './ReasoningSwitcher';
import { PromptQueue } from './PromptQueue';
import { PromptInput, PromptInputTextarea, PromptInputFooter } from './PromptInput';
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

const CLAUDE_COMMANDS: SlashItem[] = [
  { cmd: '/btw', desc: 'Ask about this conversation in a side panel', hint: '<question>' },
  { cmd: '/fork', desc: 'Open a new session with this conversation’s history' },
];

type SideQuestion = {
  pending: boolean;
  hidden?: boolean;
  answer?: string;
  error?: string;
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

const MIB = 1024 * 1024;
const NATIVE_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp']);

interface DraftAttachment {
  id: string;
  name: string;
  size: number;
  media_type: string;
  data_b64: string;
  url?: string;
}

async function readAttachment(f: File): Promise<DraftAttachment> {
  const bytes = new Uint8Array(await f.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const isImage = NATIVE_IMAGE_TYPES.has(f.type) && f.size > 0;
  return {
    id: crypto.randomUUID(),
    name: f.name || (isImage ? 'image' : 'attachment'),
    size: f.size,
    media_type: f.type,
    data_b64: btoa(bin),
    url: isImage ? URL.createObjectURL(f) : undefined,
  };
}

function DraftAttachmentItem({ image, onSelect, onRemove }: {
  image: DraftAttachment;
  onSelect: (image: ImageSelection) => void;
  onRemove: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const { url, name } = image;
  return (
    <Attachment size="xs" state={failed ? 'error' : 'done'} className="max-w-[min(100%,16rem)] flex-nowrap">
      <AttachmentMedia variant={url && !failed ? 'image' : 'icon'}>
        {!url ? <FileIcon aria-hidden="true" /> : failed ? <ImageIcon aria-hidden="true" /> : <img src={url} alt="" onError={() => setFailed(true)} />}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name}</AttachmentTitle>
        {failed && <AttachmentDescription>Image unavailable</AttachmentDescription>}
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label={`Remove ${name}`} onClick={onRemove}>
          <X />
        </AttachmentAction>
      </AttachmentActions>
      {url && !failed && (
        <AttachmentTrigger
          aria-label={`View ${name}`}
          onClick={(event) => onSelect({ src: url, label: name, trigger: event.currentTarget })}
        />
      )}
    </Attachment>
  );
}

// Unsent drafts survive switching conversations (in memory, per session).
interface Draft {
  text: string;
  images: DraftAttachment[];
}

const emptyDraft: Draft = { text: '', images: [] };
const useDrafts = create<Map<string, Draft>>(() => new Map());

function updateDraft(sessionId: string, update: (draft: Draft) => Draft) {
  useDrafts.setState((drafts) => {
    const current = drafts.get(sessionId) ?? emptyDraft;
    const draft = update(current);
    if (draft === current) return drafts;
    const next = new Map(drafts);
    if (draft.text || draft.images.length) next.set(sessionId, draft);
    else next.delete(sessionId);
    return next;
  }, true);
}
export function setComposerDraft(sessionId: string, text: string) {
  updateDraft(sessionId, (current) => ({ ...current, text }));
}

const SESSION_COMMAND = /^\/(btw|fork)(?:\s+([\s\S]*))?$/;
const forkRequests = new Map<string, string>();
const queuedDrafts = new Map<string, Draft & { id: string }>();

function UsageLimitBanner({ text, blocked, resetsAt }: { text: string; blocked: boolean; resetsAt?: number }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (resetsAt == null) return;
    const timer = window.setTimeout(() => setHidden(true), Math.max(0, resetsAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [resetsAt]);

  if (hidden || (resetsAt != null && resetsAt <= Date.now())) return null;
  return (
    <div className={cn('flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs',
      blocked ? 'border-destructive/40 bg-danger-bg text-destructive' : 'border-warn-border bg-warn-bg text-warn-fg')}>
      <Gauge aria-hidden="true" className="size-4 shrink-0" />
      <span role={blocked ? 'alert' : 'status'} className="min-w-0 flex-1 break-words">{text}</span>
      <Button size="icon-sm" variant="ghost" aria-label="Dismiss usage limit warning" onClick={() => setHidden(true)}>
        <X />
      </Button>
    </div>
  );
}

export function Composer({
  session,
  status,
  mode,
  disabled,
  onNeedResume,
  agentName = 'Agent',
  firstPrompt,
  branch,
  forkRef,
}: {
  session: Session;
  status: SessionStatus;
  mode: PermissionMode;
  disabled?: boolean;
  onNeedResume?: () => Promise<void>;
  agentName?: string;
  firstPrompt?: boolean;
  branch?: ReactNode;
  forkRef?: Ref<(throughSeq: number) => Promise<void>>;
}) {
  const modelList = useModelList(session.id).data;
  const reportedModel = useSessionStore((s) => s.sessions[session.id]?.model);
  const model = (reportedModel === undefined ? session.model : reportedModel) ?? modelList?.current ?? modelList?.default_model;
  const modelOption = findModel(model, modelList?.models);
  const listedModel = modelList?.current ?? modelList?.default_model ?? null;
  const currentWindow = model === listedModel || (modelOption && modelOption === findModel(listedModel, modelList?.models))
    ? modelList?.context_window : undefined;
  const contextWindow = currentWindow ?? modelOption?.context_window;
  const qc = useQueryClient();
  const draft = useDrafts((drafts) => drafts.get(session.id) ?? emptyDraft);
  const { text, images } = draft;
  const setText = (text: string) => setComposerDraft(session.id, text);
  const setImages = (update: (images: DraftAttachment[]) => DraftAttachment[]) =>
    updateDraft(session.id, (current) => ({ ...current, images: update(current.images) }));
  const [preview, setPreview] = useState<ImageSelection | null>(null);
  const [sending, setSending] = useState(false);
  const [readingAttachments, setReadingAttachments] = useState(0);
  const [stopping, setStopping] = useState(false);
  const sendInFlight = useRef(false);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashIdx, setSlashIdx] = useState(0);
  // taller editor for long prompts; UI-only, back to normal on session switch.
  const [expanded, setExpanded] = useState(false);
  // saved editor height (default 300px), clamped to what the window allows right now.
  const composerHeight = useUiStore((s) => s.composerHeight);
  const setComposerHeight = useUiStore((s) => s.setComposerHeight);
  const viewportHeight = useViewportHeight();
  const editorHeight = effectiveComposerHeight(composerHeight, viewportHeight);
  const editorMax = effectiveComposerHeight(COMPOSER.max, viewportHeight);
  const ta = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const working = status === 'working' || status === 'blocked';
  const queue = useSessionStore((state) => state.sessions[session.id]?.promptQueue);
  const usageLimit = useSessionStore((state) => state.sessions[session.id]?.usageLimit);
  const queueOnSend = working || !!queue?.entries.length;
  const [queueUpdating, setQueueUpdating] = useState(false);
  const outcomes = useSessionStore((state) => state.sessions[session.id]?.submissions);
  const changingReasoning = useIsMutating({ mutationKey: ['reasoning-effort', session.id] }) > 0;
  const typedSlash = text.startsWith('/') && !/\s/.test(text);
  const typedSkill = session.engine === 'codex' && text.startsWith('$') && !/\s/.test(text);
  const clearCommand = images.length === 0 && !/[\r\n]/.test(text)
    ? /^\/clear(?:\s+(.+))?$/.exec(text.trim())
    : null;
  useEffect(() => {
    setExpanded(false);
    setPreview(null);
  }, [session.id]);
  useEffect(() => {
    const submitted = queuedDrafts.get(session.id);
    if (sending || !submitted) return;
    if (!queue?.entries.some(({ id }) => id === submitted.id) && outcomes?.[submitted.id]?.status !== 'accepted') return;
    queuedDrafts.delete(session.id);
    if (text.trim() === submitted.text && images === submitted.images) {
      updateDraft(session.id, (current) => current === draft ? emptyDraft : current);
      setExpanded(false);
    }
  }, [draft, images, outcomes, queue, sending, session.id, text]);
  // Engine-reported commands: built-ins plus the project's/user's skills and custom commands.
  const commands = useQuery({
    queryKey: commandsKey(session.id),
    queryFn: () => api.sessionListCommands(session.id),
    staleTime: 30_000,
    retry: (n, e) => errCode(e) !== 'unsupported' && n < 1,
  });
  const engineCommands = commands.data?.commands;
  const sessionCommand = SESSION_COMMAND.exec(text.trim());
  const sideQuestionKey = ['side-question', session.id] as const;
  const { data: sideQuestion } = useQuery<SideQuestion>({
    queryKey: sideQuestionKey,
    queryFn: skipToken,
    gcTime: Infinity,
  });
  const available: SlashItem[] = engineCommands?.length
    ? [
        ...engineCommands
          // Project/user skills first: they're what people come to the menu for.
          .filter((c) => !['btw', 'fork'].includes(c.name) || (session.engine === 'codex' && !c.builtin))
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
  const all = session.engine === 'claude'
    ? [...available, ...CLAUDE_COMMANDS.filter(({ cmd }) => cmd !== '/fork' || !queueOnSend)]
    : available;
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

  async function askSideQuestion(question: string) {
    if (qc.getQueryData<SideQuestion>(sideQuestionKey)?.pending) {
      toast('A side question is already running.', 'error');
      return;
    }
    if (!question || images.length) {
      qc.setQueryData<SideQuestion>(sideQuestionKey, {
        pending: false,
        error: images.length ? 'Remove attachments before asking a side question.' : 'Enter a question after /btw.',
      });
      return;
    }
    qc.setQueryData<SideQuestion>(sideQuestionKey, { pending: true });
    try {
      if (onNeedResume) await onNeedResume();
      const answer = await api.sessionSideQuestion(session.id, question);
      qc.setQueryData<SideQuestion>(sideQuestionKey, (current) => ({ ...current, answer, pending: false }));
      updateDraft(session.id, (current) => current === draft ? emptyDraft : current);
    } catch (error) {
      qc.setQueryData<SideQuestion>(sideQuestionKey, (current) => ({ ...current, error: errMsg(error), pending: false }));
    }
  }

  async function send(compact = false, throughSeq?: number) {
    const forkFromMessage = throughSeq !== undefined;
    const body = forkFromMessage ? '/fork' : compact ? '/compact' : text.trim();
    const command = forkFromMessage ? SESSION_COMMAND.exec(body) : sessionCommand;
    if (!body || disabled || sendInFlight.current || (!compact && (changingReasoning || readingAttachments))) return;
    if (!compact && command && session.engine !== 'claude') {
      toast('This command is only available for Claude sessions.', 'error');
      return;
    }
    if (!compact && command?.[1] === 'btw') {
      await askSideQuestion(command[2] ?? '');
      return;
    }
    const forking = !compact && command?.[1] === 'fork';
    const invalidForkDraft = !forkFromMessage && (command?.[2] || images.length);
    if (forking && (invalidForkDraft || working || !!queue?.entries.length)) {
      toast(invalidForkDraft
        ? 'Use /fork without a prompt or attachments.'
        : 'Wait for Claude and its prompt queue to finish before forking.', 'error');
      return;
    }
    if (!forking && !compact && !clearCommand &&
        (images.length > 100 || images.reduce((total, file) => total + file.size, 0) > 20 * MIB)) {
      toast('A message supports up to 100 attachments and 20 MiB in total.', 'error');
      return;
    }
    sendInFlight.current = true;
    setSending(true);
    const directCompact = body === '/compact' && (compact || images.length === 0);
    const queued = !forking && !(clearCommand && !compact) && !directCompact;
    const previous = queuedDrafts.get(session.id);
    const id = queued
      ? previous?.text === body && previous.images === images ? previous.id : crypto.randomUUID()
      : undefined;
    const { startSendingPrompt, finishSendingPrompt } = useSessionStore.getState();
    if (id && !queueOnSend && !useSessionStore.getState().sendingPrompts[session.id]) {
      startSendingPrompt(session.id, {
        id, text: body, attachments: images.map(({ name, media_type, url }) => ({
          name, media_type, ...(url ? {} : { kind: 'file' }),
        })),
      });
    }
    try {
      if (forking) {
        if (onNeedResume) await onNeedResume();
        const forkKey = throughSeq === undefined ? session.id : `${session.id}:${throughSeq}`;
        const requestId = forkRequests.get(forkKey) ?? crypto.randomUUID();
        forkRequests.set(forkKey, requestId);
        const next = throughSeq === undefined
          ? await api.sessionFork(session.id, requestId)
          : await api.sessionFork(session.id, requestId, throughSeq);
        forkRequests.delete(forkKey);
        qc.setQueryData<Session[]>(qk.sessions(session.workspace_id), (old) =>
          [next, ...(old ?? []).filter((item) => item.id !== next.id)]);
        void qc.invalidateQueries({ queryKey: qk.sessions(session.workspace_id) });
        const ui = useUiStore.getState();
        if (ui.workspaceId === session.workspace_id && ui.sessionByWorkspace[session.workspace_id] === session.id) {
          ui.addTempTab(session.workspace_id, next.id);
          ui.selectSession(session.workspace_id, next.id);
        }
      } else if (clearCommand && !compact) {
        const next = await createWorkspaceSession(qc, session.workspace_id, session.engine, clearCommand[1]);
        const ui = useUiStore.getState();
        if (ui.workspaceId === session.workspace_id && ui.sessionByWorkspace[session.workspace_id] === session.id) {
          ui.selectSession(session.workspace_id, next.id);
        }
      } else {
        if (onNeedResume) await onNeedResume();
        const imageInputs = compact ? [] : images.filter((file) => file.url)
          .map(({ name, media_type, data_b64 }) => ({ name, media_type, data_b64 }));
        const files = compact ? [] : images.filter((file) => !file.url)
          .map(({ name, data_b64 }) => ({ name, data_b64 }));
        if (directCompact) {
          await api.sessionPrompt(session.id, body, imageInputs);
        } else if (id) {
          queuedDrafts.set(session.id, { text: body, images, id });
          await api.sessionPromptQueue(session.id, {
            kind: 'enqueue', message_id: id, text: body, images: imageInputs,
            ...(files.length > 0 && { files }),
          });
          queuedDrafts.delete(session.id);
          if (!useSessionStore.getState().sessions[session.id]) finishSendingPrompt(session.id, id);
        }
        qc.invalidateQueries({ queryKey: qk.sessions(session.workspace_id) });
        qc.invalidateQueries({ queryKey: ['workspaces'] });
      }
      if (!forkFromMessage && !compact && useDrafts.getState().get(session.id) === draft) {
        updateDraft(session.id, () => emptyDraft);
        if (ta.current?.id === `composer-${session.id}`) setExpanded(false);
      }
    } catch (e) {
      if (id) finishSendingPrompt(session.id, id);
      toast(errMsg(e), 'error');
    } finally {
      sendInFlight.current = false;
      setSending(false);
      if (!forkFromMessage) ta.current?.focus();
    }
  }

  useImperativeHandle(forkRef, () => (throughSeq) => send(false, throughSeq));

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
    if (disabled) return;
    setReadingAttachments((count) => count + 1);
    try {
      for (const file of files) {
        if (file.size > 15 * MIB) {
          toast(`${file.name} exceeds the 15 MiB attachment limit.`, 'error');
          continue;
        }
        try {
          const attachment = await readAttachment(file);
          setImages((current) => [...current, attachment]);
        } catch {
          toast(`Could not read ${file.name || 'the attachment'}.`, 'error');
        }
      }
    } finally {
      setReadingAttachments((count) => count - 1);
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

  const showStop = working && !sessionCommand;

  return (
    <div className={cn(COLUMN, 'flex flex-col gap-1.5', branch ? 'pb-2' : 'pb-6', expanded ? 'min-h-0 shrink' : 'shrink-0')}>
      {sideQuestion && !sideQuestion.hidden && (
        <Alert role="region" aria-label="Side question" className="flex max-h-48 flex-col gap-1 overflow-y-auto" variant={sideQuestion.error ? 'destructive' : 'default'}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium">Side question</span>
            <Button variant="ghost" size="icon-sm" aria-label="Close side question" onClick={() => {
              qc.setQueryData<SideQuestion>(sideQuestionKey, (current) => current && { ...current, hidden: true });
            }}>
              <X aria-hidden="true" />
            </Button>
          </div>
          {sideQuestion.answer
            ? <div role="status"><Markdown text={sideQuestion.answer} /></div>
            : <AlertDescription role="status">{sideQuestion.error ?? 'Asking Claude…'}</AlertDescription>}
        </Alert>
      )}
      {!!queue?.entries.length && (
        <PromptQueue key={session.id} queue={queue} sessionId={session.id}
          blocked={working || stopping || queueUpdating} updating={queueUpdating}
          updateQueue={updateQueue} onSelect={setPreview} />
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
      {usageLimit && <UsageLimitBanner key={JSON.stringify([session.id, usageLimit.text, usageLimit.blocked, usageLimit.resetsAt])} {...usageLimit} />}
      <PromptInput
        onSubmit={(event) => { event.preventDefault(); void send(); }}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes('Files')) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
        }}
        onDrop={(event) => {
          const transfer = event.dataTransfer;
          if (!transfer.files.length && !transfer.types.includes('Files')) return;
          event.preventDefault();
          if (disabled) return;
          if (transfer.items?.length) {
            const files: File[] = [];
            for (const item of Array.from(transfer.items)) {
              if (item.kind !== 'file') continue;
              const entry = item.webkitGetAsEntry?.();
              if (entry?.isDirectory) {
                toast(`Could not attach ${entry.name}. Choose individual files.`, 'error');
                continue;
              }
              const file = item.getAsFile();
              if (file) files.push(file);
            }
            void addFiles(files);
          } else {
            void addFiles(Array.from(transfer.files));
          }
        }}
      >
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
          <AttachmentGroup aria-label="Attachments" role="group">
            {images.map((img) => (
              <DraftAttachmentItem
                key={img.id}
                image={img}
                onSelect={setPreview}
                onRemove={() => setImages((current) => current.filter((item) => item !== img))}
              />
            ))}
          </AttachmentGroup>
        ) : null}
        <ImagePreview image={preview} onClose={() => setPreview(null)} />
        <label htmlFor={`composer-${session.id}`} className="sr-only">
          Message the agent
        </label>
        <PromptInputTextarea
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
              } else if (sideQuestion && !sideQuestion.hidden) {
                qc.setQueryData<SideQuestion>(sideQuestionKey, { ...sideQuestion, hidden: true });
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
            // Expanded: saved height, but shrink when the pane is short so the toolbar stays on screen.
            expanded ? 'shrink' : 'max-h-60 field-sizing-content',
          )}
          style={expanded ? { height: editorHeight } : undefined}
        />
        <PromptInputFooter>
          <div className="-my-1 -ml-1 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
            <input
              ref={fileRef}
              type="file"
              multiple
              hidden
              onChange={(e) => {
                addFiles([...(e.target.files ?? [])]);
                e.target.value = '';
              }}
            />
            <Tooltip content="Attach files, drop files, or paste an image">
              <Button variant="ghost" size="icon-sm" className="shrink-0" aria-label="Attach files" onClick={() => fileRef.current?.click()} disabled={disabled}>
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
            {(session.engine === 'codex' || session.engine === 'claude') && <ReasoningSwitcher session={session} disabled={!!disabled || !!onNeedResume || working || sending} />}
          </div>
          {working && sessionCommand && (
            <Button size="icon-sm" className="shrink-0" variant="destructive" type="button"
              onClick={interrupt} disabled={disabled || stopping} aria-label="Stop" title="Stop">
              <Square aria-hidden="true" fill="currentColor" />
            </Button>
          )}
          <Button
            size="icon-sm"
            className="shrink-0"
            variant={showStop ? 'destructive' : 'default'}
            type={showStop ? 'button' : 'submit'}
            onClick={showStop ? interrupt : undefined}
            disabled={disabled || (showStop ? stopping : !text.trim() || sending || changingReasoning || readingAttachments > 0)}
            aria-label={showStop ? 'Stop' : queueOnSend && !sessionCommand ? 'Queue message' : 'Send'}
            title={showStop ? 'Stop' : queueOnSend && !sessionCommand ? 'Queue message' : 'Send'}
          >
            {showStop ? <Square aria-hidden="true" fill="currentColor" /> : <ArrowUp aria-hidden="true" />}
          </Button>
        </PromptInputFooter>
      </PromptInput>
      {branch && (
        <div className="flex min-w-0 shrink-0 items-center px-1 text-xs text-muted-foreground">
          {branch}
        </div>
      )}
    </div>
  );
}
