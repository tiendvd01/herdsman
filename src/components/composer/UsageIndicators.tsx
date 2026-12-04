// Session context usage.
import { useSessionStore } from '@/stores/useSessionStore';
import { clampPct, levelOf, type UsageLevel } from '@/lib/usageFormat';
import { cn } from '@/lib/utils';

const tokenFormat = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 2,
});

const TONE: Record<UsageLevel, string> = {
  normal: 'text-primary',
  warn: 'text-warn-fg',
  danger: 'text-destructive',
};

export function UsageIndicators({ sessionId, contextWindow, estimateBeforeUsage, onCompact, compactDisabled }: {
  sessionId: string;
  contextWindow?: number;
  estimateBeforeUsage?: boolean;
  onCompact?: () => void;
  compactDisabled?: boolean;
}) {
  const reportedPct = useSessionStore((s) => s.sessions[sessionId]?.ctxPct);
  const tokens = useSessionStore((s) => s.sessions[sessionId]?.contextTokens);
  const used = tokens && Number.isFinite(tokens.used) ? tokenFormat.format(tokens.used) : '0';
  const limit = tokens?.max ?? contextWindow;
  const ctxPct = clampPct(reportedPct ?? (tokens && limit ? tokens.used / limit * 100 : 0)) ?? 0;
  const max = limit != null && Number.isFinite(limit) ? tokenFormat.format(limit) : '—';
  const estimated = estimateBeforeUsage && !tokens && max !== '—';
  const label = `Context used ${ctxPct}%`;
  const level = levelOf(ctxPct);
  return (
    <div className="flex items-center gap-2 px-1 text-[9px] leading-5 text-muted-foreground">
      <span role="status" aria-label={`${label}, ${used} of ${estimated ? 'approximately ' : ''}${max} tokens`} data-level={level}
        title={estimated ? 'Estimated context window before Claude reports usage' : undefined}
        className="inline-flex min-w-0 items-center gap-2">
        <span className="shrink-0 whitespace-nowrap tabular-nums">{used} / {estimated && '~'}{max}</span>
        <span aria-hidden="true" className="h-1 w-16 shrink-0 overflow-hidden rounded-full bg-border">
          <span className={cn('block h-full rounded-full bg-current', TONE[level])}
            style={{ width: `${ctxPct}%` }} />
        </span>
        <span className="shrink-0 tabular-nums">{ctxPct}%</span>
      </span>
      {onCompact && level !== 'normal' && (
        <button type="button" aria-label="Compact" title="Compact context"
          className="shrink-0 rounded-sm border px-1.5 leading-4 hover:bg-accent disabled:opacity-50"
          disabled={compactDisabled} onClick={onCompact}>
          Compact
        </button>
      )}
    </div>
  );
}
