// Four per-session approval modes; "Bypass all approvals" needs its own confirmation (FR-022a/b).
import { useState } from 'react';
import { Check, ChevronDown, Shield, ShieldAlert } from 'lucide-react';
import { api, errMsg } from '@/lib/api';
import type { PermissionMode, Session } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { toast } from '@/components/ui/toast';
import { useQueryClient } from '@tanstack/react-query';
import { qk } from '@/lib/queries';

export const MODES: Record<Exclude<PermissionMode, 'custom'>, { label: string; desc: string }> = {
  ask: { label: 'Ask', desc: 'Wait for approval before each action' },
  accept_edits: { label: 'Edit', desc: 'Allow workspace edits; ask before shell commands' },
  auto: { label: 'Auto', desc: 'Approve routine actions; ask before risky ones' },
  bypass: { label: 'Bypass', desc: 'Run every action without asking' },
};

const CODEX_MODES = {
  auto: { label: 'Ask', desc: 'Allow workspace changes; ask before extra access.' },
  accept_edits: { label: 'Auto', desc: 'Automatically review requests for extra access.' },
  bypass: { label: 'Bypass', desc: 'Allow file edits and commands outside the workspace.' },
  custom: { label: 'Custom', desc: 'Use your Codex configuration.' },
};

export function ModeSwitcher({ session, mode }: { session: Session; mode: PermissionMode }) {
  const qc = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const isCodex = session.engine === 'codex';
  const modes: Partial<Record<PermissionMode, (typeof MODES)['ask']>> = isCodex ? CODEX_MODES : MODES;
  const cur = modes[mode] ?? (isCodex ? { label: 'Read-only' } : MODES.ask);

  async function setMode(m: PermissionMode, confirmBypass = false) {
    try {
      await api.sessionSetPermissionMode(session.id, m, confirmBypass);
      qc.invalidateQueries({ queryKey: qk.sessions(session.workspace_id) });
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant={mode === 'bypass' ? 'warn' : 'ghost'} size="xs"
            className="shrink-0 gap-1 font-normal [&_svg]:size-[15px] @max-[34rem]/composer:w-7 @max-[34rem]/composer:px-0"
            aria-label={`Permission mode: ${cur.label}`} title={cur.label}>
            {mode === 'bypass'
              ? <ShieldAlert aria-hidden="true" />
              : <Shield aria-hidden="true" className="hidden @max-[34rem]/composer:block" />}
            <span className="@max-[34rem]/composer:hidden">{cur.label}</span>
            <ChevronDown aria-hidden="true" className="text-muted-foreground @max-[34rem]/composer:hidden" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" className="w-80">
          {(Object.entries(modes) as [PermissionMode, (typeof MODES)['ask']][]).map(([m, { label, desc }]) => {
            return (
              <DropdownMenuItem key={m} onSelect={() => (m === 'bypass' ? setConfirm(true) : setMode(m))} className="items-start">
                <Check className={m === mode ? 'mt-0.5' : 'mt-0.5 invisible'} />
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">{label}</span>
                  <span className="text-xs text-muted-foreground">{desc}</span>
                </div>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        destructive
        title="Turn on “Bypass”?"
        description={`The agent can edit files and run shell commands without asking. This becomes the default for new ${isCodex ? 'Codex' : 'Claude'} sessions until you change modes.`}
        confirmLabel="Turn on"
        onConfirm={async () => {
          await setMode('bypass', true);
          setConfirm(false);
        }}
      />
    </>
  );
}
