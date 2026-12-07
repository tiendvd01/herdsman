import { useState } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { useQuery } from '@tanstack/react-query';
import { AtSign, ExternalLink, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { Input, NativeSelect } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { api, errMsg } from '@/lib/api';
import { useUiStore } from '@/stores/useUiStore';
import { ModuleHeader } from './ModuleHeader';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export function IssueMentionsView() {
  const account = useUiStore((state) => state.githubAccount);
  const desktop = isTauri();
  const [search, setSearch] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const query = useQuery({
    queryKey: ['issue-mentions', account],
    queryFn: () => api.issueMentions(account),
    enabled: desktop,
    retry: false,
    staleTime: 60_000,
  });
  const term = search.trim().toLowerCase();
  const mentions = (query.data ?? []).filter(({ unread, repository, number, title }) =>
    (!unreadOnly || unread) && `${repository} #${number} ${title}`.toLowerCase().includes(term),
  );

  return (
    <section aria-labelledby="issue-mentions-title" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <ModuleHeader id="issue-mentions-title" title="Issue Mentions" />
      {desktop && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 px-6 pt-4">
          <Input aria-label="Search issue mentions" type="search" placeholder="Search issue mentions…" className="max-w-xs" value={search} onChange={(event) => setSearch(event.target.value)} />
          <NativeSelect aria-label="Read status" className="w-auto" value={unreadOnly ? 'unread' : 'all'} onChange={(event) => setUnreadOnly(event.target.value === 'unread')}>
            <option value="all">All mentions</option>
            <option value="unread">Unread</option>
          </NativeSelect>
          <Button className="ml-auto" variant="outline" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>
            <RefreshCw aria-hidden="true" data-icon="inline-start" className={query.isFetching ? 'motion-safe:animate-spin' : undefined} />
            {query.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 py-4">
        {query.isError && (
          <Alert variant={query.data ? 'default' : 'destructive'}><AlertDescription>{errMsg(query.error)}</AlertDescription></Alert>
        )}
        {desktop && query.isPending && <p role="status" className="text-sm text-muted-foreground">Loading issue mentions…</p>}
        {(!desktop || (query.data && mentions.length === 0)) && (
          <Empty>
            <EmptyMedia><AtSign aria-hidden="true" /></EmptyMedia>
            <EmptyDescription>
              {!desktop ? 'Issue mentions are available in the desktop app.' :
                term || unreadOnly ? 'No issue mentions match your filters.' : 'No issue mentions in the last 30 days.'}
            </EmptyDescription>
          </Empty>
        )}
        {mentions.length > 0 && (
          <ul aria-label="Issue mentions" className="flex flex-col gap-2">
            {mentions.map(({ repository, number, title, unread, updatedAt }) => {
              const date = new Date(updatedAt);
              return (
                <li key={`${repository}#${number}`} className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="wrap-anywhere text-sm font-medium">{title}</h2>
                      {unread && <Badge variant="info">Unread</Badge>}
                    </div>
                    <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                      <span className="wrap-anywhere">{repository} #{number}</span>
                      {Number.isFinite(date.getTime()) && <time dateTime={updatedAt}>{dateFormat.format(date)}</time>}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" aria-label={`Open ${repository} #${number} on GitHub`} onClick={() => {
                    void api.issueMentionOpen(repository, number).catch((error) => toast(errMsg(error), 'error'));
                  }}>
                    <ExternalLink aria-hidden="true" data-icon="inline-start" />
                    Open in GitHub
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
