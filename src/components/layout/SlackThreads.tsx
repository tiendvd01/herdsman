import { useState } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Languages, MessagesSquare, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyMedia } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { api, errMsg, type SlackThread } from '@/lib/api';
import { cn } from '@/lib/utils';
import { slackLanguage } from '@/components/settings/SlackSettingsSection';
import { useUiStore } from '@/stores/useUiStore';
import { ModuleHeader } from './ModuleHeader';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function slackDate(ts: string) {
  const date = new Date(Number(ts.split('.')[0]) * 1000);
  return Number.isFinite(date.getTime()) ? date : undefined;
}

export function SlackThreadsView() {
  const desktop = isTauri();
  const qc = useQueryClient();
  const threads = useQuery({ queryKey: ['slack-threads'], queryFn: api.slackThreads, enabled: desktop });
  const [link, setLink] = useState('');
  const [selectedId, setSelectedId] = useState<string>();
  const add = useMutation({
    mutationFn: () => api.slackThreadAdd(link),
    onSuccess: (thread) => {
      setLink('');
      setSelectedId(thread.id);
      void qc.invalidateQueries({ queryKey: ['slack-threads'] });
    },
  });
  const list = threads.data ?? [];
  const selected = list.find(({ id }) => id === selectedId) ?? list[0];

  return (
    <section aria-labelledby="slack-threads-title" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <ModuleHeader id="slack-threads-title" title="Slack Threads" />
      {desktop && (
        <form className="flex shrink-0 flex-wrap items-center gap-2 px-6 pt-4" onSubmit={(event) => {
          event.preventDefault();
          if (link.trim()) add.mutate();
        }}>
          <Input aria-label="Slack thread link" placeholder="Paste a Slack thread link…" className="max-w-md"
            value={link} onChange={(event) => setLink(event.target.value)} />
          <Button type="submit" disabled={!link.trim() || add.isPending}>
            <Plus aria-hidden="true" data-icon="inline-start" />
            {add.isPending ? 'Adding…' : 'Add thread'}
          </Button>
        </form>
      )}
      {add.isError && (
        <div className="px-6 pt-2">
          <Alert variant="destructive"><AlertDescription>{errMsg(add.error)}</AlertDescription></Alert>
        </div>
      )}
      {threads.isError && (
        <div className="px-6 pt-2">
          <Alert variant="destructive"><AlertDescription>{errMsg(threads.error)}</AlertDescription></Alert>
        </div>
      )}
      {(!desktop || (threads.isSuccess && list.length === 0)) ? (
        <div className="px-6 py-4">
        <Empty>
          <EmptyMedia><MessagesSquare aria-hidden="true" /></EmptyMedia>
          <EmptyDescription>
            {!desktop ? 'Slack threads are available in the desktop app.'
              : 'Paste a Slack message link to follow its thread. In Slack, use “Copy link” on a message.'}
          </EmptyDescription>
        </Empty>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 gap-4 px-6 py-4">
          <ul aria-label="Slack threads" className="flex w-72 shrink-0 flex-col gap-1 overflow-y-auto">
            {list.map((thread) => (
              <li key={thread.id}>
                <button type="button" aria-current={thread.id === selected?.id ? 'true' : undefined}
                  onClick={() => setSelectedId(thread.id)}
                  className={cn('w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    thread.id === selected?.id && 'bg-muted')}>
                  <span className="line-clamp-2 wrap-anywhere">{thread.title}</span>
                  <span className="block text-xs text-muted-foreground">{slackDate(thread.ts) ? dateFormat.format(slackDate(thread.ts)) : thread.channel}</span>
                </button>
              </li>
            ))}
          </ul>
          {selected && <ThreadDetail key={selected.id} thread={selected} onRemoved={() => setSelectedId(undefined)} />}
        </div>
      )}
    </section>
  );
}

function ThreadDetail({ thread, onRemoved }: { thread: SlackThread; onRemoved: () => void }) {
  const qc = useQueryClient();
  const messages = useQuery({
    queryKey: ['slack-thread', thread.id],
    queryFn: () => api.slackThreadMessages(thread.id),
    retry: false,
    staleTime: 60_000,
  });
  const [showTranslation, setShowTranslation] = useState(false);
  const language = slackLanguage();
  const texts = messages.data?.map(({ text }) => text) ?? [];
  const translation = useQuery({
    queryKey: ['slack-translation', thread.id, language, texts],
    queryFn: () => api.slackTranslate(texts, language),
    enabled: showTranslation && texts.length > 0,
    retry: false,
    staleTime: Infinity,
  });
  async function remove() {
    try {
      await api.slackThreadRemove(thread.id);
      onRemoved();
      await qc.invalidateQueries({ queryKey: ['slack-threads'] });
    } catch (error) {
      toast(errMsg(error), 'error');
    }
  }
  const openSettings = () => useUiStore.getState().setScreen('settings');

  return (
    <article aria-labelledby="slack-thread-title" className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 id="slack-thread-title" className="min-w-0 flex-1 wrap-anywhere text-sm font-semibold">{thread.title}</h2>
        <div className="flex flex-wrap gap-2">
          <Button variant={showTranslation ? 'secondary' : 'outline'} size="sm" disabled={!messages.data?.length}
            aria-pressed={showTranslation} onClick={() => setShowTranslation((value) => !value)}>
            <Languages aria-hidden="true" data-icon="inline-start" />
            {translation.isFetching ? 'Translating…' : `Translate to ${language}`}
          </Button>
          <Button variant="outline" size="sm" disabled={messages.isFetching} onClick={() => void messages.refetch()}>
            <RefreshCw aria-hidden="true" data-icon="inline-start" className={messages.isFetching ? 'motion-safe:animate-spin' : undefined} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={() => void api.openWebUrl(thread.url).catch((error) => toast(errMsg(error), 'error'))}>
            <ExternalLink aria-hidden="true" data-icon="inline-start" />
            Open in Slack
          </Button>
          <Button variant="outline" size="sm" aria-label={`Remove ${thread.title}`} onClick={() => void remove()}>
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </div>
      {messages.isError && (
        <Alert variant="destructive">
          <AlertDescription>
            {errMsg(messages.error)}{' '}
            <button type="button" className="underline" onClick={openSettings}>Open Settings</button>
          </AlertDescription>
        </Alert>
      )}
      {showTranslation && translation.isError && (
        <Alert variant="destructive"><AlertDescription>{errMsg(translation.error)}</AlertDescription></Alert>
      )}
      {messages.isPending && <p role="status" className="text-sm text-muted-foreground">Loading thread…</p>}
      <ol aria-label="Messages" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        {messages.data?.map((message, index) => {
          const date = slackDate(message.ts);
          const translated = showTranslation ? translation.data?.[index] : undefined;
          return (
            <li key={message.ts} className="rounded-lg border border-border bg-surface p-3">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-sm font-medium">{message.author}</span>
                {date && <time dateTime={date.toISOString()} className="text-xs text-muted-foreground">{dateFormat.format(date)}</time>}
              </div>
              <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-sm">{translated ?? message.text}</p>
              {translated && translated !== message.text && (
                <details className="mt-2 text-xs text-muted-foreground">
                  <summary className="cursor-pointer">Original</summary>
                  <p className="mt-1 whitespace-pre-wrap wrap-anywhere">{message.text}</p>
                </details>
              )}
            </li>
          );
        })}
      </ol>
    </article>
  );
}
