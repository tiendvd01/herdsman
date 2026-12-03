import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api, errMsg } from '@/lib/api';
import { useSessionStore } from '@/stores/useSessionStore';

export function SubagentDetail({ sessionId, target, toolUseId, terminal, codex, running }: {
  sessionId: string;
  target?: string;
  toolUseId?: string;
  terminal?: boolean;
  codex?: boolean;
  running: boolean;
}) {
  const [draft, setDraft] = useState('');
  const child = useSessionStore((s) => toolUseId ? s.sessions[sessionId]?.subagents?.[toolUseId] : undefined);
  const disconnected = useSessionStore((s) => !!(s.sessions[sessionId]?.closed || s.sessions[sessionId]?.error));
  const remoteOutput = terminal || codex;
  const output = useQuery({
    queryKey: ['subagent-output', sessionId, target],
    queryFn: () => terminal ? api.terminalRead(target!, 500) : api.subagentOutput(sessionId, target!),
    enabled: !!remoteOutput && !!target && (terminal || !disconnected),
    refetchInterval: running ? 2000 : false,
    retry: false,
  });
  const send = useMutation({
    mutationFn: (message: string) => api.subagentSend(sessionId, target!, message, !!terminal),
    onSuccess: (_, message) => setDraft((value) => value.trim() === message ? '' : value),
  });
  const relay = useMutation({
    mutationFn: (message: string) => api.sessionPromptQueue(sessionId, {
      kind: 'enqueue',
      message_id: crypto.randomUUID(),
      text: `Forward this user message to the existing subagent ${JSON.stringify(target)} using SendMessage. Do not start a new agent.\n\n${message}`,
      images: [],
    }),
    onSuccess: (_, message) => setDraft((value) => value.trim() === message ? '' : value),
  });
  const text = remoteOutput ? output.data : [...(child?.entries ?? []), child?.streaming?.text].filter(Boolean).join('\n\n');
  const log = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  useEffect(() => {
    if (log.current && follow.current) log.current.scrollTop = log.current.scrollHeight;
  }, [text]);
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-md border border-border p-2">
      <div
        ref={log}
        tabIndex={0}
        aria-label="Subagent output"
        className="max-h-72 overflow-auto whitespace-pre-wrap break-words text-xs"
        onScroll={(event) => {
          const el = event.currentTarget;
          follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
      >
        {text || (output.error ? errMsg(output.error) : output.isFetching ? 'Loading output…' : 'No output yet.')}
      </div>
      {running && target && (terminal || !disconnected) && (
        <form className="flex min-w-0 gap-2" onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim() && !send.isPending && !relay.isPending) {
            relay.reset();
            send.mutate(draft.trim());
          }
        }}>
          <Input className="min-w-0" aria-label="Message to subagent" placeholder="Message to subagent" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <Button type="submit" size="sm" disabled={!draft.trim() || send.isPending || relay.isPending}>Send</Button>
        </form>
      )}
      {send.error && !relay.isSuccess && <p role="alert" className="break-words text-xs text-destructive">{errMsg(send.error)}</p>}
      {send.error && !terminal && !codex && target && !disconnected && (
        <Button type="button" size="sm" variant="outline" disabled={!draft.trim() || relay.isPending || send.isPending}
          onClick={() => relay.mutate(draft.trim())}>
          Queue via main agent
        </Button>
      )}
      {relay.isSuccess && <p role="status" className="text-xs text-muted-foreground">Queued for the main agent to forward.</p>}
      {relay.error && <p role="alert" className="break-words text-xs text-destructive">{errMsg(relay.error)}</p>}
    </div>
  );
}
