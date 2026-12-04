import { useId, useState } from 'react';
import { Bot, ChevronDown } from 'lucide-react';
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace';
import { activityStatusLabel, type Disclosure } from '@/components/conversation/ActivityTrace';
import { useSessionStore, type Item } from '@/stores/useSessionStore';
import type { ActivityStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SubagentDetail } from './SubagentDetail';

export function SubagentTrace({ sessionId, agent, disclosure, terminal }: {
  sessionId: string;
  agent: Extract<Item, { kind: 'activity_status' }>;
  disclosure?: Disclosure;
  terminal?: boolean;
}) {
  const id = useId();
  const [localOpen, setLocalOpen] = useState(false);
  const open = disclosure?.open ?? localOpen;
  const setOpen = disclosure?.onOpenChange ?? setLocalOpen;
  const disconnected = useSessionStore((s) => {
    const session = s.sessions[sessionId];
    return !!(session?.closed || session?.error || session?.syncError);
  });
  const status = !terminal && disconnected && ['running', 'pending', 'blocked'].includes(agent.status) ? 'unknown' : agent.status;
  const running = status === 'running';
  return (
    <Trace>
      <button type="button" className="py-1.5" aria-expanded={open} aria-controls={id}
        aria-label={`${agent.label} ${activityStatusLabel[status]}`} onClick={() => setOpen(!open)}>
        <TraceLine status={status === 'failed' ? 'error' : running ? 'running' : undefined}>
          <TraceIcon><Bot /></TraceIcon>
          <TraceTitle className="whitespace-normal break-words">{agent.label}</TraceTitle>
          <span className="shrink-0 text-xs">{activityStatusLabel[status]}</span>
          {agent.durationMs != null && <span className="shrink-0 text-xs">{Math.round(agent.durationMs / 1000)}s</span>}
          <TraceIcon><ChevronDown className={cn(open && 'rotate-180')} /></TraceIcon>
        </TraceLine>
      </button>
      <div id={id} hidden={!open}>
        {open && <SubagentDetail sessionId={sessionId} target={agent.agentId} toolUseId={agent.agentToolUseId}
          codex={agent.codex} terminal={terminal} running={running || (!!terminal && status === 'idle')} prompt={agent.prompt} model={agent.model} detail={agent.detail} />}
      </div>
    </Trace>
  );
}

export function hcSubagentStatus(node: {
  state: string;
  status?: string | null;
  reason?: string | null;
  exit_code?: number | null;
}): ActivityStatus {
  if (node.state !== 'live') {
    if (node.reason === 'killed' || node.reason === 'parent_exited' || node.exit_code === 130 || node.exit_code === 143) return 'stopped';
    if (node.exit_code != null) return node.exit_code === 0 ? 'completed' : 'failed';
    return 'unknown';
  }
  switch (node.status) {
    case 'working': return 'running';
    case 'done': return 'completed';
    case 'blocked': return 'blocked';
    case 'error': return 'failed';
    case 'idle': return 'idle';
    default: return 'unknown';
  }
}
