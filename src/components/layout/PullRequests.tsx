import { ModuleHeader } from './ModuleHeader';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { invoke, isTauri } from '@tauri-apps/api/core';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Bell, ChevronDown, CircleCheck, CircleX, GitPullRequest, Info, Mail, MailOpen, RefreshCw, Trash2, TriangleAlert } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/toast';
import { api, errCode, errMsg } from '@/lib/api';
import { IS_MAC } from '@/lib/platform';
import { useGitHubProjects } from '@/lib/queries';
import { useUiStore } from '@/stores/useUiStore';
import { CopyGitHubLinkButton } from './CopyGitHubLinkButton';
import { PullRequestStatusChip, pullRequestDetailKey } from './PullRequestActivity';
import { PullRequestDetails, PullRequestUpdated, pullRequestProgress, type PullRequest } from './PullRequestDetails';

interface Notification {
  repository: string;
  projects: { id: string; name: string }[];
  event: { key: string; title: string; number: number; kind: string; read: boolean; at?: string };
}

type NotificationFilter = 'Unread' | 'Read' | 'All';
type NotificationAction = 'read' | 'unread' | 'delete';

function notificationKey({ repository, event }: Notification) {
  return JSON.stringify([repository, event.key]);
}

const notificationTypes = {
  warning: { label: 'Warning', variant: 'warn', Icon: TriangleAlert },
  approved: { label: 'Approved', variant: 'success', Icon: CircleCheck },
  info: { label: 'Info', variant: 'info', Icon: Info },
  error: { label: 'Error', variant: 'danger', Icon: CircleX },
} as const;

const notificationTypeByEvent = new Map<string, keyof typeof notificationTypes>([
  ['Review requested', 'warning'],
  ['Changes requested', 'warning'],
  ['Base branch update required', 'warning'],
  ['Approved', 'approved'],
  ['CI failed', 'error'],
]);

function getNotificationType(kind: string) {
  return notificationTypes[notificationTypeByEvent.get(kind) ?? 'info'];
}

function NotificationTypeBadge({ kind }: { kind: string }) {
  const { label, variant, Icon } = getNotificationType(kind);
  return <Badge variant={variant}><Icon aria-hidden="true" />{label}</Badge>;
}

const notificationTimeFormatter = new Intl.DateTimeFormat('en', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

function NotificationTime({ at }: { at?: string }) {
  if (!at) return null;
  const date = new Date(at);
  if (!Number.isFinite(date.getTime())) return null;
  return <time dateTime={at} title={date.toLocaleString('en')}>{notificationTimeFormatter.format(date)}</time>;
}

export type WorktreePull = {
  number: number;
  headRefName: string;
  state: 'OPEN' | 'MERGED' | 'CLOSED';
  isDraft: boolean;
};

interface Snapshot {
  account?: string;
  error?: string;
  projects: Record<string, { repository?: string; error?: string; stale?: boolean; pulls: PullRequest[]; worktreePulls?: WorktreePull[] }>;
  notifications: Notification[];
}

const queryKey = ['pull-requests'] as const;
export const allProjects = 'all';
const views = [
  { key: 'overview', label: 'Overview', countVariant: 'muted' },
  { key: 'authored', label: 'Authored by Me', countVariant: 'success' },
  { key: 'requested', label: 'Review Requested', countVariant: 'info' },
  { key: 'notifications', label: 'Notifications', countVariant: 'warn' },
] as const;
type ContentView = typeof views[number]['key'];
type Target = { projectId: string; repository: string; number: number; account: string; notificationTitle?: string };

function rowId(projectId: string, repository: string, number: number) {
  return `pull-request-${projectId}-${repository}-${number}`;
}

export async function openOriginal(repository: string, number: number) {
  try {
    await invoke('pull_request_open', { repository, number });
    return true;
  } catch (error) {
    toast(errMsg(error), 'error');
    return false;
  }
}

export function usePullRequests() {
  const projectQuery = useGitHubProjects();
  const { data: projects = [], isSuccess } = projectQuery;
  const githubAccount = useUiStore((s) => s.githubAccount);
  const accountQueryKey = [...queryKey, githubAccount] as const;
  const screen = useUiStore((s) => s.screen);
  const workspaceProjectId = useUiStore((s) => s.projectId);
  const setScreen = useUiStore((s) => s.setScreen);
  const [projectFilter, setProjectFilter] = useState<string>();
  const [view, setView] = useState<ContentView>('overview');
  const [target, setTarget] = useState<Target>();
  const [choice, setChoice] = useState<Notification>();
  const [updatingNotifications, setUpdatingNotifications] = useState(false);
  const client = useQueryClient();
  const previous = useRef<{ account?: string; keys: Set<string> }>();
  const openNotification = useRef<(item: Notification, account?: string) => void>();
  const query = useQuery({
    queryKey: accountQueryKey,
    queryFn: async (): Promise<Snapshot> => {
      try {
        return await invoke<Snapshot>('pull_requests_refresh', { githubAccount });
      } catch (error) {
        if (errCode(error) === 'offline') throw error;
        return { error: errMsg(error), projects: {}, notifications: [] };
      }
    },
    enabled: isTauri() && isSuccess,
    refetchInterval: 60_000,
    refetchIntervalInBackground: true,
    gcTime: 0,
    retry: false,
  });
  const projectRepositories = projects.map(({ id, repository }) => `${id}:${repository}`).sort().join(',');
  useEffect(() => {
    if (isSuccess && isTauri()) void client.invalidateQueries({ queryKey });
  }, [projectRepositories, isSuccess, client]);

  useEffect(() => {
    setTarget(undefined);
    setChoice(undefined);
  }, [githubAccount]);

  const data = query.data;
  useEffect(() => {
    const inaccessible = new Set(Object.values(data?.projects ?? {})
      .filter((project) => project.error && !project.stale)
      .map((project) => project.repository));
    client.removeQueries({
      queryKey: [pullRequestDetailKey],
      type: 'inactive',
      predicate: ({ queryKey: [, selected, account, repository] }) => selected !== githubAccount
        || Boolean(data?.error || (data?.account && account !== data.account))
        || (typeof repository === 'string' && inaccessible.has(repository)),
    });
  }, [client, data, githubAccount]);
  const error = query.isError ? errMsg(query.error) : data?.error;
  const stale = query.isError && Boolean(data?.account);
  const preferredProject = projectFilter ?? workspaceProjectId;
  const projectId = projects.find((project) => project.id === preferredProject)?.id ?? allProjects;
  useEffect(() => {
    if (screen === 'pull-requests' && isSuccess) setProjectFilter(projectId);
  }, [screen, isSuccess, projectId]);

  const visibleProjects = projectId === allProjects ? projects : projects.filter((project) => project.id === projectId);
  const projectLists = visibleProjects.map((project) => ({ ...project, current: data?.projects[project.id] }));
  const current = target && target.account === data?.account
    ? projectLists.find(({ id }) => id === target.projectId)?.current : undefined;
  const validTarget = target && current?.repository === target.repository && (!current.error || current.stale)
    && !data?.error ? target : undefined;
  const pull = validTarget && current?.pulls.find((item) => item.number === validTarget.number);
  const detail = validTarget && (pull || validTarget.notificationTitle !== undefined)
    ? { ...validTarget, pull, error: current?.error } : undefined;
  const hasDetail = detail !== undefined;
  useEffect(() => {
    if (target && !hasDetail) setTarget(undefined);
  }, [target, hasDetail]);

  const notifications = (data?.notifications ?? []).flatMap((item) => {
    const eligible = item.projects.filter((candidate) => projects.some((project) => project.id === candidate.id));
    return eligible.length ? [{ ...item, projects: eligible }] : [];
  });
  const unread = notifications.filter(({ event }) => !event.read).length;
  const visibleNotifications = notifications.filter((item) =>
    projectId === allProjects || item.projects.some((project) => project.id === projectId));
  async function updateNotifications(items: Notification[], action: NotificationAction) {
    const account = data?.account;
    if (!account || updatingNotifications || !items.length) return false;
    const eventsByRepository = new Map<string, Set<string>>();
    for (const { repository, event } of items) {
      const events = eventsByRepository.get(repository) ?? new Set<string>();
      events.add(event.key);
      eventsByRepository.set(repository, events);
    }

    setUpdatingNotifications(true);
    try {
      const scope = {
        account,
        eventsByRepository: Object.fromEntries(
          Array.from(eventsByRepository, ([repository, events]) => [repository, [...events]]),
        ),
      };
      const read = action === 'read';
      if (action === 'delete') await invoke('pull_requests_dismiss', scope);
      else await invoke('pull_requests_set_read', { ...scope, read });
      if (useUiStore.getState().githubAccount !== githubAccount) return false;
      await client.cancelQueries({ queryKey: accountQueryKey, exact: true });
      client.setQueryData<Snapshot>(accountQueryKey, (snapshot) => {
        if (!snapshot || snapshot.account !== account) return snapshot;
        return {
          ...snapshot,
          notifications: snapshot.notifications.flatMap((notification) => {
            if (!eventsByRepository.get(notification.repository)?.has(notification.event.key)) return [notification];
            return action === 'delete' ? [] : [{ ...notification, event: { ...notification.event, read } }];
          }),
        };
      });
      if (action === 'delete') {
        setChoice((current) => current && eventsByRepository.get(current.repository)?.has(current.event.key) ? undefined : current);
      }
      return true;
    } catch (error) {
      const message = action === 'delete' ? 'delete notifications' : `mark notifications as ${action}`;
      toast(`Could not ${message}. Try again. ${errMsg(error)}`, 'error');
      return false;
    } finally {
      setUpdatingNotifications(false);
    }
  }

  async function showNotification(item: Notification, destination?: string, fromToast = false) {
    if (!data?.account) return;
    const id = destination ?? item.projects.find((project) => project.id === projectId)?.id
      ?? (item.projects.length === 1 ? item.projects[0].id : undefined);
    setScreen('pull-requests');
    if (fromToast) setView('overview');
    if (!id) {
      setProjectFilter(allProjects);
      setTarget(undefined);
      setChoice(item);
      return;
    }
    setChoice(undefined);
    setProjectFilter(id);
    setTarget({ projectId: id, repository: item.repository, number: item.event.number, account: data.account, notificationTitle: item.event.title });
    await markNotificationRead(item);
  }

  async function markNotificationRead(item: Notification) {
    const account = data?.account;
    if (!account || item.event.read || useUiStore.getState().githubAccount !== githubAccount) return;
    try {
      await invoke('pull_requests_read', { account, repository: item.repository, eventKey: item.event.key });
      await client.cancelQueries({ queryKey: accountQueryKey, exact: true });
      client.setQueryData<Snapshot>(accountQueryKey, (snapshot) => {
        if (!snapshot || snapshot.account !== account) return snapshot;
        return {
          ...snapshot,
          notifications: snapshot.notifications.map((notification) =>
            notification.repository === item.repository && notification.event.key === item.event.key
              ? { ...notification, event: { ...notification.event, read: true } }
              : notification),
        };
      });
    } catch (error) {
      toast(errMsg(error), 'error');
    }
  }

  useEffect(() => {
    openNotification.current = (item, account) => {
      if (data?.account !== account) return;
      const latest = notifications.find((candidate) => candidate.repository === item.repository && candidate.event.key === item.event.key);
      if (latest) void showNotification(latest, undefined, true);
    };
  });
  useEffect(() => {
    if (!data) return;
    const last = previous.current;
    const keys = last?.account === data.account ? new Set(last?.keys) : new Set<string>();
    for (const item of data.notifications) {
      if (last && last.account === data.account && !keys.has(notificationKey(item)) && !item.event.read) {
        const name = item.projects.map((project) => project.name).join(', ');
        if (IS_MAC) {
          void api.notify(`Pull request · ${item.event.kind}`, `${item.repository} #${item.event.number} · ${item.event.title}`, false)
            .catch((error) => console.error('Could not send pull request notification', error));
        } else {
          toast(`${name} · #${item.event.number} ${item.event.title} · ${item.event.kind}`, 'info', {
            label: 'View',
            run: () => openNotification.current?.(item, data.account),
          }, <NotificationTypeBadge kind={item.event.kind} />);
        }
      }
      keys.add(notificationKey(item));
    }
    previous.current = { account: data.account, keys };
  }, [data]);

  return { projectQuery, projectId, projectLists, view, unread, detail, choice, showNotification,
    openNotificationOnGitHub: async (item: Notification) => {
      if (await openOriginal(item.repository, item.event.number)) await markNotificationRead(item);
    },
    githubAccount, updatingNotifications, updateNotifications,
    worktreePullsByProject: data?.account && !data.error ? data.projects : undefined,
    selectView: (next: ContentView) => {
      setView(next);
      setTarget(undefined);
      setChoice(undefined);
    },
    openDetail: (id: string, repository: string, number: number) => {
      if (!data?.account) return;
      setTarget({ projectId: id, repository, number, account: data.account });
      setChoice(undefined);
    },
    closeDetail: () => setTarget(undefined),
    notifications: visibleNotifications,
    selectProject: (id: string) => {
      setProjectFilter(id);
      setTarget(undefined);
      setChoice(undefined);
    },
    error,
    stale,
    summaryUpdatedAt: query.dataUpdatedAt,
    loading: query.isFetching,
    refresh: () => {
      void projectQuery.refetch();
      void query.refetch();
    },
  };
}

type Tracker = ReturnType<typeof usePullRequests>;

const roles = [
  { key: 'authored', label: 'Authored by Me', empty: 'No open pull requests authored by you.' },
  { key: 'requested', label: 'Review Requested', empty: 'No pull requests awaiting your review.' },
] as const;

function messageFor(error: string, stale?: boolean) {
  return stale ? `Showing last known data. ${error}` : error;
}

export function PullRequestsView({ tracker }: { tracker: Tracker }) {
  const { detail, projectLists, notifications, choice, view } = tracker;
  const [notificationFilter, setNotificationFilter] = useState<NotificationFilter>('Unread');
  const [selection, setSelection] = useState<Set<string>>(new Set());
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const toggleProject = (id: string) => setCollapsed((old) => {
    const next = new Set(old);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const filteredNotifications = notifications.filter(({ event }) =>
    notificationFilter === 'All' || event.read === (notificationFilter === 'Read'));
  const selectedNotifications = filteredNotifications.filter((item) => selection.has(notificationKey(item)));
  const allSelected = filteredNotifications.length > 0 && selectedNotifications.length === filteredNotifications.length;

  useEffect(() => {
    setSelection(new Set());
  }, [tracker.projectId, tracker.githubAccount, view]);

  async function updateSelection(action: NotificationAction) {
    if (await tracker.updateNotifications(selectedNotifications, action)) setSelection(new Set());
  }
  const scroll = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);
  const destination = useRef<HTMLButtonElement>(null);
  const resume = useRef<{ top: number; row: string; view: ContentView; project: string }>();
  const detailKey = detail && rowId(detail.projectId, detail.repository, detail.number);
  const desktop = isTauri();
  const canShowSnapshot = desktop && (!tracker.error || tracker.stale);
  const waiting = desktop && (tracker.projectQuery.isPending || (!tracker.error && projectLists.some(({ current }) => !current)));
  const loaded = !waiting && projectLists.some(({ current }) => current?.repository && (!current.error || current.stale));
  const counts = {
    overview: undefined,
    authored: loaded ? projectLists.reduce((total, { current }) => total + (current?.pulls.filter((pr) => pr.role === 'authored').length ?? 0), 0) : undefined,
    requested: loaded ? projectLists.reduce((total, { current }) => total + (current?.pulls.filter((pr) => pr.role === 'requested').length ?? 0), 0) : undefined,
    notifications: loaded ? notifications.filter(({ event }) => !event.read).length : undefined,
  };

  useLayoutEffect(() => {
    if (!scroll.current) return;
    if (detailKey) {
      scroll.current.scrollTop = 0;
      title.current?.focus({ preventScroll: true });
      return;
    }
    const last = resume.current;
    resume.current = undefined;
    scroll.current.scrollTop = 0;
    if (last?.view === view && last.project === tracker.projectId) {
      scroll.current.scrollTop = last.top;
      const row = document.getElementById(last.row);
      (row ?? listTitle.current)?.focus({ preventScroll: true });
    }
  }, [detailKey, view, tracker.projectId]);

  useLayoutEffect(() => {
    if (choice) destination.current?.focus();
  }, [choice]);

  return (
    <section aria-labelledby="pull-requests-title" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <ModuleHeader id="pull-requests-title" title="Pull Requests" />

      <Tabs value={view} onValueChange={(value) => tracker.selectView(value as ContentView)} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-6 pt-4">
          <TabsList aria-label="Pull request views" className="h-auto max-w-full flex-wrap justify-start">
            {views.map(({ key, label, countVariant }) => (
              <TabsTrigger key={key} value={key}>
                {label}
                {counts[key] !== undefined && (
                  <Badge variant={counts[key] ? countVariant : 'muted'} className="h-auto rounded-full px-1 tabular-nums">{counts[key]}</Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
          <Button variant="outline" size="sm" disabled={tracker.loading || !desktop} onClick={tracker.refresh}>
            <RefreshCw aria-hidden="true" data-icon="inline-start" className={tracker.loading ? 'motion-safe:animate-spin' : undefined} />
            {tracker.loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>

        {detail && (
          <div className="shrink-0 px-6 pt-2">
            <Button variant="ghost" size="sm" onClick={() => {
              resume.current ??= { top: 0, row: '', view, project: tracker.projectId };
              tracker.closeDetail();
            }}>
              <ArrowLeft aria-hidden="true" data-icon="inline-start" />
              Back to list
            </Button>
          </div>
        )}

        <TabsContent ref={scroll} value={view} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-6 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          {tracker.error && (
            <Alert variant={tracker.stale ? 'default' : 'destructive'} className="mb-4">
              <AlertDescription>{messageFor(tracker.error, tracker.stale)}</AlertDescription>
            </Alert>
          )}
          {detail ? (
            <>
              {detail.error && (
                <Alert className="mb-4"><AlertDescription>{messageFor(detail.error, true)}</AlertDescription></Alert>
              )}
              <PullRequestDetails
                key={detailKey + ':' + detail.account}
                ref={title}
                projectId={detail.projectId}
                account={detail.account}
                summaryUpdatedAt={tracker.summaryUpdatedAt}
                pull={detail.pull}
                number={detail.number}
                notificationTitle={detail.notificationTitle}
                repository={detail.repository}
                onOpen={() => void openOriginal(detail.repository, detail.number)}
              />
            </>
          ) : (
            <div className="flex min-w-0 flex-col gap-4">
              <h2 ref={listTitle} tabIndex={-1} className="sr-only">{views.find(({ key }) => key === view)?.label} list</h2>
              {tracker.projectQuery.isError && (
                <Alert variant="destructive"><AlertDescription>Could not load projects.</AlertDescription></Alert>
              )}
              {desktop && tracker.projectQuery.isPending && <p role="status" className="text-sm text-muted-foreground">Loading projects…</p>}
              {!tracker.projectQuery.isPending && !tracker.projectQuery.isError && projectLists.length === 0 && (
                <Empty><EmptyMedia><GitPullRequest /></EmptyMedia><EmptyDescription>Add a project with a GitHub origin to see its pull requests.</EmptyDescription></Empty>
              )}
              {!desktop && (
                <Empty><EmptyMedia><GitPullRequest /></EmptyMedia><EmptyDescription>Pull requests are available in the desktop app.</EmptyDescription></Empty>
              )}
              {canShowSnapshot && view !== 'notifications' && projectLists.map(({ id, name, current }) => {
                const repository = current?.repository;
                return (
                  <section key={id} aria-label={name} className="flex min-w-0 flex-col gap-2">
                    <header className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                      <h3 className="min-w-0 text-sm font-semibold">
                        <button type="button" aria-expanded={!collapsed.has(id)} onClick={() => toggleProject(id)}
                          className="flex min-w-0 cursor-pointer items-center gap-1 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          <ChevronDown aria-hidden="true" className={`size-4 shrink-0 text-muted-foreground transition-transform ${collapsed.has(id) ? '-rotate-90' : ''}`} />
                          <span className="wrap-anywhere">{name}</span>
                        </button>
                      </h3>
                      {repository && <span className="wrap-anywhere text-xs text-muted-foreground">{repository}</span>}
                    </header>
                    {!collapsed.has(id) && <>
                    {current?.error && <Alert variant={current.stale ? 'default' : 'destructive'}><AlertDescription>{messageFor(current.error, current.stale)}</AlertDescription></Alert>}
                    {!current && <p role="status" className="text-sm text-muted-foreground">Loading pull requests…</p>}
                    {repository && current && (!current.error || current.stale) && (
                      <div className="flex min-w-0 flex-col gap-4">
                        {roles.filter((role) => view === 'overview' || view === role.key).map((role) => {
                          const pulls = current.pulls.filter((pr) => pr.role === role.key);
                          return (
                            <section key={role.key} aria-label={role.label} className="flex min-w-0 flex-col gap-2">
                              <h4 className="text-xs font-medium text-muted-foreground">{role.label}</h4>
                              {pulls.length === 0 && <p className="py-3 text-xs text-muted-foreground">{role.empty}</p>}
                              {pulls.map((pr) => {
                                const idForRow = rowId(id, repository, pr.number);
                                return (
                                  <div key={pr.number} className="relative min-w-0">
                                    <button type="button" id={idForRow}
                                      className="group grid w-full min-w-0 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-lg border border-border bg-surface py-3 pr-12 pl-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                                      onClick={() => {
                                        resume.current = { top: scroll.current?.scrollTop ?? 0, row: idForRow, view, project: tracker.projectId };
                                        tracker.openDetail(id, repository, pr.number);
                                      }}>
                                      <GitPullRequest aria-hidden="true" className="mt-1 size-4 text-git-rename-fg" />
                                      <span className="flex min-w-0 flex-col gap-1">
                                        <span className="line-clamp-2 wrap-anywhere text-sm font-semibold">{pr.title}</span>
                                        <span className="flex flex-wrap gap-x-2 text-xs font-normal text-muted-foreground">
                                          <span className="wrap-anywhere">{repository} · #{pr.number}</span>
                                          <PullRequestUpdated updatedAt={pr.updatedAt} />
                                        </span>
                                        <span className="flex flex-wrap gap-1.5">
                                          {pullRequestProgress(pr).map(({ label, ...status }) => {
                                            if (status.value === 'No update reported') return null;
                                            const text = label === 'CI' || status.value === 'Unknown' ? `${label} ${status.value.toLowerCase()}` : status.value;
                                            return <PullRequestStatusChip key={label} {...status} value={text} />;
                                          })}
                                        </span>
                                      </span>
                                    </button>
                                    <CopyGitHubLinkButton url={`https://github.com/${repository}/pull/${pr.number}`}
                                      label={`${repository} #${pr.number}`} className="absolute top-2 right-2" />
                                  </div>
                                );
                              })}
                            </section>
                          );
                        })}
                      </div>
                    )}
                    </>}
                  </section>
                );
              })}
              {canShowSnapshot && view === 'notifications' && projectLists.map(({ id, name, current }) => current?.error && (
                <Alert key={id} variant={current?.stale ? 'default' : 'destructive'}>
                  <AlertDescription>{name} · {messageFor(current.error, current.stale)}</AlertDescription>
                </Alert>
              ))}
              {canShowSnapshot && (waiting || loaded || notifications.length > 0) && projectLists.length > 0 && (view === 'overview' || view === 'notifications') && (
                <section aria-label="PR Notifications" className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">Notifications</h3>
                    <div role="group" aria-label="Filter notifications" className="flex gap-1 rounded-md bg-muted p-1">
                      {(['Unread', 'Read', 'All'] as const).map((filter) => (
                        <Button key={filter} variant={notificationFilter === filter ? 'outline' : 'ghost'} size="xs"
                          aria-pressed={notificationFilter === filter}
                          disabled={tracker.updatingNotifications}
                          onClick={() => {
                            if (filter === notificationFilter) return;
                            setNotificationFilter(filter);
                            setSelection(new Set());
                          }}>
                          {filter}
                        </Button>
                      ))}
                    </div>
                  </div>
                  {choice && (
                    <div role="group" aria-label="Choose a project" className="flex flex-wrap items-center gap-2 rounded-md border border-border px-3 py-2">
                      <span className="text-xs text-muted-foreground">{choice.event.title}</span>
                      {choice.projects.map((project, i) => (
                        <Button key={project.id} ref={i === 0 ? destination : undefined} variant="outline" size="xs"
                          onClick={() => void tracker.showNotification(choice, project.id)}>
                          {project.name}
                        </Button>
                      ))}
                    </div>
                  )}
                  {filteredNotifications.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3">
                      <label className="flex min-h-7 cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                        <input type="checkbox" className="size-4 accent-primary"
                          aria-label="Select all visible notifications"
                          checked={allSelected}
                          disabled={tracker.updatingNotifications}
                          ref={(input) => { if (input) input.indeterminate = selectedNotifications.length > 0 && !allSelected; }}
                          onChange={(event) => setSelection(new Set(event.target.checked ? filteredNotifications.map(notificationKey) : []))} />
                        {selectedNotifications.length > 0 ? `${selectedNotifications.length} selected` : 'Select all'}
                      </label>
                      {selectedNotifications.length > 0 && (
                        <div role="group" aria-label="Selected notification actions" className="flex flex-wrap gap-1">
                          <Button variant="ghost" size="xs" disabled={tracker.updatingNotifications || selectedNotifications.every(({ event }) => event.read)}
                            onClick={() => void updateSelection('read')}>Mark as read</Button>
                          <Button variant="ghost" size="xs" disabled={tracker.updatingNotifications || selectedNotifications.every(({ event }) => !event.read)}
                            onClick={() => void updateSelection('unread')}>Mark as unread</Button>
                          <Button variant="ghost" size="xs" className="text-destructive" disabled={tracker.updatingNotifications}
                            onClick={() => void updateSelection('delete')}>Delete</Button>
                        </div>
                      )}
                    </div>
                  )}
                  {filteredNotifications.length === 0 && (
                    <Empty>
                      <EmptyMedia><Bell /></EmptyMedia>
                      <EmptyDescription>{waiting ? 'Loading notifications…' : notificationFilter === 'All' ? 'No PR notifications.' : `No ${notificationFilter.toLowerCase()} PR notifications.`}</EmptyDescription>
                    </Empty>
                  )}
                  {projectLists.map(({ id, name }) => {
                    const items = filteredNotifications.filter((item) => item.projects.some((project) => project.id === id));
                    if (!items.length) return null;
                    return (
                      <section key={id} aria-label={name} className="flex min-w-0 flex-col gap-2">
                        <h4 className="wrap-anywhere text-sm font-medium">{name}</h4>
                        <ul className="@container min-w-0 divide-y divide-border overflow-hidden rounded-lg border bg-card">
                          {items.map((item) => {
                            const { event, repository } = item;
                            const { variant, Icon } = getNotificationType(event.kind);
                            const key = notificationKey(item);

                            return (
                              <li key={key} className={`group ${event.read ? '' : 'bg-primary/5'}`}>
                                <div className="flex min-w-0 items-center gap-2 px-3 py-2">
                                  <input type="checkbox" className="size-4 shrink-0 accent-primary"
                                    aria-label={`Select ${event.title} · ${repository}#${event.number}`}
                                    checked={selection.has(key)}
                                    disabled={tracker.updatingNotifications}
                                    onChange={(input) => {
                                      const checked = input.target.checked;
                                      setSelection((current) => {
                                        const next = new Set(current);
                                        if (checked) next.add(key);
                                        else next.delete(key);
                                        return next;
                                      });
                                    }} />
                                  <div className="flex min-w-0 flex-1 flex-col items-start gap-1 @[42rem]:flex-row @[42rem]:items-center @[42rem]:gap-3">
                                    <button type="button"
                                      aria-label={`${event.title} · #${event.number} · Open on GitHub${event.read ? '' : ' (Unread)'}`}
                                      className={`min-h-6 min-w-0 max-w-full cursor-pointer truncate rounded-sm text-left text-sm hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring @[42rem]:flex-1 ${event.read ? 'font-normal' : 'font-semibold'}`}
                                      title={event.title}
                                      onClick={() => void tracker.openNotificationOnGitHub(item)}>
                                      {event.title}
                                    </button>
                                    <div className="flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 @[42rem]:max-w-[45%] @[42rem]:flex-nowrap">
                                      <span className="min-w-0 truncate font-mono text-xs text-muted-foreground" title={`${repository}#${event.number}`}>
                                        {repository}#{event.number}
                                      </span>
                                      <Badge variant={variant} className="h-auto min-h-5 max-w-full whitespace-normal">
                                        <Icon aria-hidden="true" />{event.kind}
                                      </Badge>
                                      {event.at && (
                                        <span className="text-xs text-muted-foreground @[42rem]:hidden"><NotificationTime at={event.at} /></span>
                                      )}
                                    </div>
                                    {!event.read && <span className="sr-only">Unread</span>}
                                  </div>
                                  <div className="grid shrink-0 items-center @[42rem]:w-28">
                                    {event.at && (
                                      <span className="col-start-1 row-start-1 hidden text-right text-xs tabular-nums text-muted-foreground group-hover:invisible group-focus-within:invisible @[42rem]:block">
                                        <NotificationTime at={event.at} />
                                      </span>
                                    )}
                                    <div role="group" aria-label="Notification actions"
                                      className="pointer-events-none col-start-1 row-start-1 flex items-center justify-end gap-0.5 opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                                      <Button variant="ghost" size="icon-sm" disabled={tracker.updatingNotifications}
                                        aria-label={`${event.read ? 'Mark as unread' : 'Mark as read'}: ${event.title}`} title={event.read ? 'Mark as unread' : 'Mark as read'}
                                        onClick={() => void tracker.updateNotifications([item], event.read ? 'unread' : 'read')}>
                                        {event.read ? <Mail /> : <MailOpen />}
                                      </Button>
                                      <Button variant="ghost" size="icon-sm" className="text-destructive" disabled={tracker.updatingNotifications}
                                        aria-label={`Delete: ${event.title}`} title="Delete"
                                        onClick={() => void tracker.updateNotifications([item], 'delete')}>
                                        <Trash2 />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    );
                  })}
                </section>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
