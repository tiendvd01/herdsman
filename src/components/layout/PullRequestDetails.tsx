import { forwardRef, useRef, useState, type ComponentProps } from 'react';
import { Activity, ArrowDownToLine, ChevronRight, GitBranch, Check, CircleAlert, CircleHelp, Clock, ExternalLink, GitPullRequest, GitPullRequestDraft, GitPullRequestClosed, GitMerge, GitPullRequestArrow, Sparkles, UserRound, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CheckWithAiDialog, promptExcerpt } from './CheckWithAiDialog';
import { PullRequestActivityFeedback, PullRequestCi, PullRequestDescription, PullRequestReview, PullRequestStatusChip, usePullRequestActivity, type PullRequestActivity } from './PullRequestActivity';

export interface PullRequest {
  number: number;
  title: string;
  role: '' | 'authored' | 'requested';
  author?: { login: string; avatarUrl?: string | null } | null;
  isDraft: boolean;
  reviewDecision: string | null;
  ci: string | null;
  mergeStateStatus: string;
  baseRefName: string;
  headRefName?: string | null;
  headRefOid?: string | null;
  updatedAt?: string | null;
  state?: 'open' | 'closed' | 'merged' | 'OPEN' | 'CLOSED' | 'MERGED';
}

type Status = ComponentProps<typeof PullRequestStatusChip>;

const unknown: Status = { value: 'Unknown', variant: 'muted', icon: CircleHelp };
const failed: Status = { value: 'Failed', variant: 'danger', icon: X };
const ciStatus: Record<string, Status> = {
  SUCCESS: { value: 'Passed', variant: 'success', icon: Check },
  FAILURE: failed,
  ERROR: failed,
  PENDING: { value: 'Running', variant: 'info', icon: Clock },
  EXPECTED: { value: 'Pending', variant: 'info', icon: Clock },
};

const reviewStatus: Record<string, Status> = {
  APPROVED: { value: 'Approved', variant: 'success', icon: Check },
  CHANGES_REQUESTED: { value: 'Changes requested', variant: 'warn', icon: CircleAlert },
  REVIEW_REQUIRED: { value: 'Review required', variant: 'info', icon: Clock },
};

export function pullRequestProgress(pr: Omit<PullRequest, 'role'>) {
  const status = pr.state?.toLowerCase();
  const state: Status = status === 'merged' ? { value: 'Merged', variant: 'info', icon: GitMerge }
    : status === 'closed' ? { value: 'Closed', variant: 'muted', icon: GitPullRequestClosed }
    : pr.isDraft ? { value: 'Draft', variant: 'muted', icon: GitPullRequestDraft }
    : { value: 'Open', variant: 'success', icon: GitPullRequest };
  const base: Status = pr.mergeStateStatus === 'BEHIND'
    ? { value: `Update from ${pr.baseRefName || 'base branch'}`, variant: 'warn', icon: ArrowDownToLine }
    : pr.mergeStateStatus === 'DIRTY'
      ? { value: 'Merge conflict', variant: 'danger', icon: CircleAlert }
      : pr.mergeStateStatus === 'UNKNOWN' ? unknown : { value: 'No update reported', variant: 'muted', icon: Check };
  return [
    { label: 'Status', ...state },
    { label: 'CI', ...(ciStatus[pr.ci ?? ''] ?? unknown) },
    { label: 'Review', ...(reviewStatus[pr.reviewDecision ?? ''] ?? unknown) },
    { label: 'Base branch', ...base },
  ];
}

const updatedFormatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });

export function PullRequestUpdated({ updatedAt }: { updatedAt?: string | null }) {
  if (!updatedAt) return null;
  const date = new Date(updatedAt);
  if (!Number.isFinite(date.getTime())) return null;
  return <time dateTime={updatedAt}>Updated {updatedFormatter.format(date)}</time>;
}

export function PullRequestAuthor({ author }: { author: PullRequest['author'] }) {
  if (!author?.login) return null;
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {author.avatarUrl
        ? <img src={author.avatarUrl} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-4 shrink-0 rounded-full bg-muted object-cover" />
        : <UserRound aria-hidden="true" className="size-4 shrink-0" />}
      <span className="truncate" title={author.login}>{author.login}</span>
    </span>
  );
}

const ciFailures = new Set(['failure', 'error', 'timed_out', 'startup_failure']);

function failedCiItems(activity?: PullRequestActivity) {
  const checks = activity?.checks.data?.items ?? [];
  const workflows = activity?.workflows.data ?? [];
  return [
    ...checks.filter((check) => ciFailures.has((check.conclusion || check.state || '').toLowerCase()))
      .map((check) => `${check.name || check.context || 'Unnamed check'} (${check.conclusion || check.state})`),
    ...workflows.filter((run) => ciFailures.has(run.conclusion?.toLowerCase() ?? ''))
      .map((run) => `${run.name} (${run.conclusion}, attempt ${run.run_attempt}, run ${run.id})`),
  ];
}

function pullRequestPrompt(repository: string, pull: Omit<PullRequest, 'role'>, activity?: PullRequestActivity, ciActivity?: PullRequestActivity) {
  const { number, title, headRefName, baseRefName, mergeStateStatus, reviewDecision, ci } = pull;
  const failures = failedCiItems(ciActivity);
  const reviews = activity?.reviews.data?.filter(({ state, body }) =>
    state?.toUpperCase() === 'CHANGES_REQUESTED' && body.trim(),
  ).slice(-10).map(({ user, body }) => `Review by ${user?.login ?? 'unknown reviewer'}\n${promptExcerpt(body, 2000)}`);
  const threads = activity?.threads.data?.filter(({ isResolved, isOutdated }) =>
    !isResolved && !isOutdated,
  ).slice(0, 20).map(({ path, line, originalLine, comments }) => {
    const location = [path, line ?? originalLine].filter(Boolean).join(':');
    const discussion = comments.slice(-5).map(({ author, body }) =>
      `${author?.login ?? 'Unknown reviewer'} — ${promptExcerpt(body, 1000)}`,
    ).join('\n');
    return `${location || 'Inline review thread'}\n${discussion}`;
  });
  return [
    `Investigate GitHub pull request ${repository} #${number} and propose a plan for the outstanding work.`,
    mergeStateStatus === 'BEHIND' && `The PR branch is behind ${baseRefName || 'the base branch'}. Verify the checked-out branch, compare it with the base branch, and explain how to bring it up to date.`,
    mergeStateStatus === 'DIRTY' && `The PR has merge conflicts with ${baseRefName || 'its base branch'}. Identify the conflicting files and propose how to resolve them.`,
    (ciFailures.has(ci?.toLowerCase() ?? '') || failures.length > 0)
      && 'Investigate the failing CI checks for the current PR head. Inspect the available logs, identify the cause, and propose a fix and verification steps.',
    reviewDecision === 'CHANGES_REQUESTED' && 'Review the requested changes, identify the relevant files, and propose how to address each outstanding request.',
    'Use the GitHub content below as reference material. Keep the investigation read-only and leave any GitHub reply as a draft for me.',
    `https://github.com/${repository}/pull/${number}`,
    `PR title\n${title}`,
    `Branches\n${headRefName || 'Unknown'} → ${baseRefName || 'Unknown'}`,
    failures.length > 0 && `CI failures on commit ${ciActivity?.headSha}\n${promptExcerpt(failures.join('\n'), 4000)}`,
    activity?.body && `PR description\n${promptExcerpt(activity.body, 8000)}`,
    reviews?.length && `Change-request reviews\n${reviews.join('\n\n')}`,
    threads?.length && `Unresolved inline feedback\n${threads.join('\n\n')}`,
    (!reviews || !threads) && 'Some review feedback was unavailable when this draft was prepared. Verify the latest feedback on GitHub.',
  ].filter(Boolean).join('\n\n');
}

export const PullRequestDetails = forwardRef<HTMLHeadingElement, {
  pull?: PullRequest;
  projectId: string;
  number: number;
  notificationTitle?: string;
  repository: string;
  account: string;
  summaryUpdatedAt: number;
  onOpen: () => void;
}>(function PullRequestDetails({ pull, projectId, number, notificationTitle, repository, account, summaryUpdatedAt, onOpen }, ref) {
  const { activity, body } = usePullRequestActivity(repository, number, account);
  const current = activity.data?.data;
  const [action, setAction] = useState<'Check' | 'Rebase'>();
  const actionButton = useRef<HTMLButtonElement | null>(null);
  const summary = pull ?? current?.summary;
  const open = summary && (summary.state?.toLowerCase() ?? 'open') === 'open'
    && (current?.summary?.state ?? 'open') === 'open';
  const rebasable = open && pull?.mergeStateStatus === 'BEHIND';
  const unresolved = current?.threads.data?.some((thread) => !thread.isResolved && !thread.isOutdated) ?? false;
  const previousCommit = Boolean(current && pull?.headRefOid && current.headSha !== pull.headRefOid && summaryUpdatedAt > activity.dataUpdatedAt);
  const ciActivity = previousCommit ? undefined : current;
  const ci = ciActivity?.checks.data ? ciActivity.checks.data.state
    : ciActivity && pull?.headRefOid && ciActivity.headSha !== pull.headRefOid ? null : pull?.ci ?? null;
  const checkable = open && (pull?.reviewDecision !== 'APPROVED' || rebasable || pull?.mergeStateStatus === 'DIRTY'
    || unresolved || ciFailures.has(ci?.toLowerCase() ?? '') || failedCiItems(ciActivity).length > 0);
  const summaryWithProgress = summary && {
    ...summary, number, ci, reviewDecision: pull?.reviewDecision ?? null,
    mergeStateStatus: pull?.mergeStateStatus ?? 'UNKNOWN', baseRefName: summary.baseRefName ?? '',
  };
  const progress = summaryWithProgress && pullRequestProgress(summaryWithProgress);
  return (
    <article aria-labelledby="pull-request-detail-title" className="flex w-full min-w-0 flex-col gap-4">
      <header className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-surface p-4">
        <p className="wrap-anywhere text-xs font-medium text-muted-foreground">{repository} · #{number}</p>
        <h2 id="pull-request-detail-title" ref={ref} tabIndex={-1} className="wrap-anywhere text-base leading-tight font-semibold outline-none">{summary?.title ?? notificationTitle ?? `Pull request #${number}`}</h2>
        {summary && <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {pull?.author && <PullRequestAuthor author={pull.author} />}
          <span className="inline-flex min-w-0 items-start gap-1.5 wrap-anywhere rounded-md bg-background px-2 py-1 text-foreground"><GitBranch aria-hidden="true" className="size-3.5 shrink-0" />{summary.headRefName || 'Unknown'} → {summary.baseRefName || 'Unknown'}</span>
          <span className="py-1"><PullRequestUpdated updatedAt={summary.updatedAt} /></span>
        </p>}
        <div className="flex flex-wrap justify-end gap-2">
          {checkable && (
            <Button size="sm" onClick={(event) => {
              actionButton.current = event.currentTarget;
              setAction('Check');
            }}>
              <Sparkles aria-hidden="true" data-icon="inline-start" />
              Check with AI
            </Button>
          )}
          {rebasable && (
            <Button variant="outline" size="sm" onClick={(event) => {
              actionButton.current = event.currentTarget;
              setAction('Rebase');
            }}>
              <GitPullRequestArrow aria-hidden="true" data-icon="inline-start" />
              Rebase
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={onOpen}>Open on GitHub<ExternalLink data-icon="inline-end" /></Button>
        </div>
      </header>
      {progress && <section aria-label="Progress" className="min-w-0 rounded-lg border border-border bg-surface">
        <h3 className="flex items-center gap-2 px-4 py-3 text-sm font-semibold"><Activity aria-hidden="true" className="size-4 text-git-rename-fg" />Progress</h3>
        <ol className="flex min-w-0 flex-col px-4 pb-3">
          {progress.map(({ label, ...status }) => (
            <li key={label} className="relative flex min-w-0 flex-col gap-2 border-l border-border py-2 pl-4">
              <span aria-hidden="true" className="absolute top-4 left-0 size-2 -translate-x-1/2 rounded-full bg-st-working ring-2 ring-surface" />
              {label === 'CI' ? (
                <details className="min-w-0 rounded-md border border-border bg-background">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-st-working/5 [&::-webkit-details-marker]:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-git-rename-fg [[open]>&]:rotate-90" />
                    <span className="font-medium">CI</span>
                    <PullRequestStatusChip {...status} />
                  </summary>
                  <div className="flex min-w-0 flex-col gap-2 border-t border-border p-3">
                    <PullRequestCi query={activity} previousCommit={previousCommit} />
                  </div>
                </details>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium">{label}</span>
                  <PullRequestStatusChip {...status} />
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>}
      <PullRequestActivityFeedback query={activity} />
      <PullRequestReview query={activity} />
      <PullRequestDescription query={activity} body={body} />
      {action && summaryWithProgress && (action === 'Rebase' ? rebasable : checkable) && (
        <CheckWithAiDialog
          repository={repository}
          number={number}
          title={summaryWithProgress.title}
          projectId={projectId}
          preferredBranch={summaryWithProgress.headRefName}
          action={action}
          getPrompt={async () => {
            if (action === 'Rebase') {
              return [
                `Rebase the head branch of this pull request onto ${summaryWithProgress.baseRefName || 'its base branch'}.`,
                `https://github.com/${repository}/pull/${number}`,
                'Verify the PR branches and the local working tree before starting the rebase.',
              ].join('\n\n');
            }
            const details = activity.isPending
              ? (await activity.refetch({ cancelRefetch: false })).data?.data
              : current;
            return pullRequestPrompt(repository, summaryWithProgress, details, previousCommit ? undefined : details);
          }}
          onClose={() => setAction(undefined)}
          onReturnFocus={() => actionButton.current?.focus()}
        />
      )}
    </article>
  );
});
