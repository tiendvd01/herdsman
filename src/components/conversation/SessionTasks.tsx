import { useLayoutEffect, useRef, useState } from 'react';
import { Content as DialogContent } from '@radix-ui/react-dialog';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Bot, ChevronDown, ChevronUp, Square, Terminal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogHeader } from '@/components/ui/dialog';
import { ResizeHandle } from '@/components/layout/ResizeHandle';
import { Spinner } from '@/components/ui/spinner';
import { SubagentDetail } from '@/components/panels/SubagentDetail';
import { hcSubagentStatus } from '@/components/panels/SubagentTrace';
import { api, errMsg } from '@/lib/api';
import { qk } from '@/lib/queries';
import { currentZoomFactor } from '@/lib/uiZoom';
import type { ActivityStatus, AgentNode, Session } from '@/lib/types';
import { useSessionStore, type Item } from '@/stores/useSessionStore';
import { activityStatusLabel } from './ActivityTrace';
import { COLUMN } from './MessageList';
import { ToolCard } from './ToolCard';

type Task = {
  key: string;
  target: string;
  label: string;
  status: ActivityStatus;
  agent?: Extract<Item, { kind: 'activity_status' }>;
  terminal?: boolean;
  background?: boolean;
  toolUseId?: string;
  turnId?: string;
};

function isActive(task: Task) {
  return ['running', 'pending', 'blocked', 'idle'].includes(task.status);
}

function terminalTasks(nodes: AgentNode[]): Task[] {
  return nodes.flatMap((node) => [{
    key: `terminal:${node.terminal}`,
    target: node.terminal,
    label: node.title || node.terminal,
    status: hcSubagentStatus(node),
    terminal: true,
  }, ...terminalTasks(node.children)]);
}

export function SessionTasks({ session, items }: { session: Session; items: Item[] }) {
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Task>();
  const opener = useRef<HTMLButtonElement | null>(null);
  const summary = useRef<HTMLButtonElement>(null);
  const tree = useQuery({
    queryKey: qk.agentTree(session.id),
    queryFn: () => api.agentTree(session.id),
    enabled: !!session.hc_terminal,
    refetchInterval: 5000,
    retry: false,
  });
  const background = useQuery({
    queryKey: ['background-tasks', session.id],
    queryFn: () => api.sessionBackgroundTasks(session.id),
    enabled: session.engine === 'codex',
    refetchInterval: (query) => query.state.error ? 15_000 : 3000,
    retry: false,
  });

  const tasks: Task[] = [];
  for (const item of items) {
    if (item.kind !== 'activity_status' || !item.activityId) continue;
    const target = item.codex ? item.agentId : item.activityId.startsWith('claude-task:') ? item.activityId : undefined;
    if (!target || (!item.subagent && !item.background && selected?.key !== item.key)) continue;
    tasks.push({ key: item.key, target, label: item.label, status: item.status, agent: item, toolUseId: item.taskToolUseId, turnId: item.agentTurnId });
  }
  tasks.push(...terminalTasks(tree.data?.children ?? []));
  for (const { id, label, item_id } of background.data ?? []) {
    tasks.push({ key: `background:${id}`, target: id, label, status: 'running', background: true, toolUseId: item_id });
  }

  const active = tasks.filter(isActive);
  const task = selected && (tasks.find(({ key }) => key === selected.key)
    ?? { ...selected, status: 'unknown' as const });

  if (!active.length && !task) return null;

  return (
    <Dialog modal={false} open={open} onOpenChange={setOpen}>
      {!!active.length && (
        <div className={`${COLUMN} flex shrink-0 flex-col items-center gap-1.5 pb-2`}>
          {expanded && (
            <ul aria-label="Active tasks" className="flex max-h-28 w-full flex-col gap-1 overflow-y-auto">
              {active.map((entry) => (
                <li key={entry.key}>
                  <Button variant="outline" size="sm" className="w-full justify-start"
                    aria-haspopup="dialog" onClick={(event) => {
                      opener.current = event.currentTarget;
                      setSelected(entry);
                      setOpen(true);
                    }}>
                    {entry.status === 'running' ? <Spinner /> : entry.agent?.subagent || entry.terminal ? <Bot /> : <Terminal />}
                    <span className="min-w-0 flex-1 truncate text-left">{entry.label}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{activityStatusLabel[entry.status]}</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <Button ref={summary} type="button" variant="secondary" size="xs" className="rounded-full"
            aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            <span aria-hidden="true"><Spinner /></span>
            {active.length} active {active.length === 1 ? 'task' : 'tasks'} <ChevronDown />
          </Button>
        </div>
      )}
      {task && selected && (
        <TaskSheet key={JSON.stringify([task.key, selected.turnId])} task={task} expectedTurnId={selected.turnId}
          sessionId={session.id} open={open} restoreFocus={() => {
          const button = opener.current?.isConnected ? opener.current : summary.current;
          button?.focus();
        }} onStopped={() => {
          if (task.terminal) void tree.refetch();
          if (task.background) void background.refetch();
        }} />
      )}
    </Dialog>
  );
}

const MIN_SHEET_HEIGHT = 80;

function defaultSheetHeight() {
  return Math.max(MIN_SHEET_HEIGHT, Math.round(window.innerHeight / currentZoomFactor() / 2));
}

function TaskSheet({ task, expectedTurnId, sessionId, open, restoreFocus, onStopped }: {
  task: Task;
  expectedTurnId?: string;
  sessionId: string;
  open: boolean;
  restoreFocus: () => void;
  onStopped: () => void;
}) {
  const { agent } = task;
  const content = useRef<HTMLDivElement>(null);
  const dismissedByPointer = useRef(false);
  const [height, setHeight] = useState(defaultSheetHeight);
  const [maxHeight, setMaxHeight] = useState(640);
  const expandedHeight = useRef(height);
  const collapsed = height === MIN_SHEET_HEIGHT;

  useLayoutEffect(() => {
    if (!open) return;
    const initialHeight = defaultSheetHeight();
    setHeight(initialHeight);
    expandedHeight.current = initialHeight;
    const chat = content.current?.closest<HTMLElement>('[data-slot="chat"]');
    if (!chat) return;
    const measure = () => setMaxHeight(Math.max(MIN_SHEET_HEIGHT, chat.clientHeight - 16));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(chat);
    return () => observer.disconnect();
  }, [open]);

  function resize(next: number) {
    setHeight(next);
    if (next > MIN_SHEET_HEIGHT) expandedHeight.current = next;
  }

  const stop = useMutation({
    mutationFn: () => api.sessionStopTask(sessionId, task.target, task.terminal, task.background, expectedTurnId),
    onSuccess: onStopped,
  });
  const turnChanged = agent?.codex && expectedTurnId !== task.turnId;
  const waitingForTurn = agent?.codex && !expectedTurnId;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-clip">
      <DialogContent ref={content}
        className="task-sheet pointer-events-auto absolute inset-x-4 bottom-2 flex max-h-[calc(100%-1rem)] flex-col rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none"
        style={{ height: Math.min(height, maxHeight) }}
        onInteractOutside={(event) => {
          const { originalEvent } = event.detail;
          const chat = content.current?.closest('[data-slot="chat"]');
          if (originalEvent.type !== 'pointerdown' || (event.target instanceof Node && chat?.contains(event.target))) {
            event.preventDefault();
          } else {
            dismissedByPointer.current = true;
          }
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (!dismissedByPointer.current) restoreFocus();
          dismissedByPointer.current = false;
        }}>
        <ResizeHandle side="left" orientation="horizontal" label="Resize task sheet"
          value={Math.min(height, maxHeight)} min={MIN_SHEET_HEIGHT} max={maxHeight}
          onChange={resize} onReset={() => resize(defaultSheetHeight())}
          className="task-sheet-handle top-0! h-3!" />
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-4">
          <div className="min-w-0">
            <DialogHeader title={<span className="line-clamp-1 break-all">{task.label}</span>} description={stop.isPending ? 'Stopping…' : activityStatusLabel[task.status]} />
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="icon-sm" aria-label={collapsed ? 'Expand task sheet' : 'Collapse task sheet'}
              aria-expanded={!collapsed} onClick={() => setHeight(collapsed ? expandedHeight.current : MIN_SHEET_HEIGHT)}>
              {collapsed ? <ChevronUp /> : <ChevronDown />}
            </Button>
            <DialogClose asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close"><X /></Button>
            </DialogClose>
          </div>
        </div>
        <div hidden={collapsed} className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
          <div className="flex h-full min-w-0 flex-col gap-3">
            {(agent?.subagent || task.terminal) ? (
              <SubagentDetail fill sessionId={sessionId} target={task.terminal ? task.target : agent?.agentId}
                toolUseId={agent?.agentToolUseId} codex={agent?.codex} terminal={task.terminal}
                running={isActive(task) && !stop.isSuccess} prompt={agent?.prompt} model={agent?.model} detail={agent?.detail} />
            ) : <BackgroundOutput task={task} sessionId={sessionId} />}
            {stop.error && <p role="alert" className="break-words text-xs text-destructive">{errMsg(stop.error)}</p>}
            {isActive(task) && (
              <Button type="button" className="self-end" variant="destructive" size="sm"
                disabled={stop.isPending || stop.isSuccess || turnChanged || waitingForTurn} onClick={() => stop.mutate()}>
                {stop.isPending ? <Spinner /> : <Square />}
                {stop.isPending ? 'Stopping…' : turnChanged ? 'Reopen task to stop' : waitingForTurn ? 'Waiting for turn…' : stop.isSuccess ? 'Stop requested' : 'Stop'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </div>
  );
}

function BackgroundOutput({ task, sessionId }: { task: Task; sessionId: string }) {
  const item = useSessionStore((state) => {
    const session = state.sessions[sessionId];
    return task.toolUseId ? session?.items[session.toolIndex[task.toolUseId]] : undefined;
  });
  const command: Extract<Item, { kind: 'tool' }> | undefined = item?.kind === 'tool' ? item : task.background ? {
    kind: 'tool', key: task.key, tool_use_id: task.toolUseId ?? task.target, tool: 'Bash',
    input: { command: task.label }, shell: { status: isActive(task) ? 'running' : 'unknown', background: true },
    steps: 0, ts: 0,
  } : undefined;

  return command ? <ToolCard item={command} sessionId={sessionId} liveDetails />
    : task.agent?.detail && <p className="whitespace-pre-wrap break-words text-sm">{task.agent.detail}</p>;
}
