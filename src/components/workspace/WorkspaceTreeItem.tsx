import { GitBranch, GitMerge, GitPullRequest, GitPullRequestClosed, GitPullRequestDraft, Square } from 'lucide-react';
import { openOriginal, type WorktreePull } from '@/components/layout/PullRequests';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { TruncatedText } from '@/components/ui/truncated-text';
import type { Workspace } from '@/lib/types';
import type { useNavigationOrder } from '@/lib/useNavigationOrder';
import { cn } from '@/lib/utils';
import { WorkspaceMenu } from './WorkspaceMenu';

const pullStatuses = {
  OPEN: { label: 'Open', icon: GitPullRequest, variant: 'success' },
  DRAFT: { label: 'Draft', icon: GitPullRequestDraft, variant: 'outline' },
  MERGED: { label: 'Merged', icon: GitMerge, variant: 'outline' },
  CLOSED: { label: 'Closed', icon: GitPullRequestClosed, variant: 'danger' },
} as const;

interface WorkspaceTreeItemProps {
  workspace: Workspace;
  reorder: Pick<ReturnType<typeof useNavigationOrder>, 'row' | 'item' | 'indicator'>;
  selected: boolean;
  running: boolean;
  needsAttention: boolean;
  repository?: string;
  linkedPulls?: WorktreePull[];
  onSelect: () => void;
}

export function WorkspaceTreeItem({
  workspace,
  reorder,
  selected,
  running,
  needsAttention,
  repository,
  linkedPulls,
  onSelect,
}: WorkspaceTreeItemProps) {
  const isWt = workspace.dir_kind === 'worktree';
  const WorkspaceIcon = isWt ? GitBranch : Square;
  return (
    <li {...reorder.row(workspace.id)} className={cn(reorder.indicator,
      'group rounded-md transition-colors motion-reduce:transition-none hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground has-[[data-state=open]]:bg-sidebar-accent has-[[data-state=open]]:text-sidebar-accent-foreground',
      selected && 'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent')}>
      <div className="flex min-h-8 items-center">
        <button
          {...reorder.item(workspace.id)}
          type="button"
          aria-current={selected ? 'page' : undefined}
          title={isWt ? `Worktree · ${workspace.branch ?? workspace.work_dir}` : 'Project folder'}
          className="flex min-w-0 flex-1 items-center gap-2 self-stretch touch-none select-none rounded-md px-2 text-left focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:-outline-offset-2"
          onClick={onSelect}
        >
          <span className={cn('flex size-4 shrink-0 items-center justify-center', selected ? 'text-sidebar-primary' : 'text-muted-foreground')}>
            {running ? <Spinner className="size-3.5" label="Agent running" /> : (
              <WorkspaceIcon className="size-3.5" aria-label={isWt ? 'Worktree' : 'Project folder'} />
            )}
          </span>
          <TruncatedText className={cn('min-w-0 flex-1 truncate text-xs', selected && 'font-semibold')}>{workspace.name ?? 'New workspace'}</TruncatedText>
          {needsAttention ? <span className="size-1.5 shrink-0 rounded-full bg-st-blocked" role="img" aria-label="Session awaiting approval" /> : null}
        </button>
        <WorkspaceMenu ws={workspace} variant="sidebar" />
      </div>
      {repository && linkedPulls?.length ? (
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pb-1 pl-8 pr-2">
          {linkedPulls.map((pull) => {
            const status = pullStatuses[pull.state === 'OPEN' && pull.isDraft ? 'DRAFT' : pull.state];
            return (
              <button
                key={pull.number}
                type="button"
                aria-label={`Open pull request #${pull.number} on GitHub · ${status.label}`}
                title={`${status.label} pull request #${pull.number}`}
                className={cn('inline-flex min-h-6 cursor-pointer items-center rounded-full hover:underline focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:-outline-offset-2',
                  pull.state === 'MERGED' && 'text-[color:color-mix(in_srgb,var(--git-graph-purple),var(--foreground)_25%)]')}
                onClick={() => void openOriginal(repository, pull.number)}
              >
                <Badge variant={status.variant} className={cn('gap-1 rounded-full px-1.5 tabular-nums', pull.state === 'MERGED' && 'text-inherit')}>
                  <status.icon aria-hidden="true" />
                  #{pull.number}
                </Badge>
              </button>
            );
          })}
        </div>
      ) : null}
    </li>
  );
}
