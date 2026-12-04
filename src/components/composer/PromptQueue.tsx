// Queue composition adapted from shadcn/ui AI Elements (MIT).
import { useState } from 'react';
import { ChevronDown, ListTodo, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace';
import { HistoryAttachment } from '@/components/conversation/MessageList';
import type { ImageSelection } from '@/components/conversation/ImagePreview';
import type { PromptQueueAction } from '@/lib/api';
import type { PromptQueue as Queue } from '@/lib/types';

export function PromptQueue({ queue, sessionId, blocked, updating, updateQueue, onSelect }: {
  queue: Queue;
  sessionId: string;
  blocked: boolean;
  updating: boolean;
  updateQueue: (action: PromptQueueAction) => Promise<void>;
  onSelect: (image: ImageSelection) => void;
}) {
  const [retryId, setRetryId] = useState<string | null>(null);
  const entries = queue.entries.filter((entry) => entry.id !== queue.immediate_id);
  if (!entries.length) return null;
  const head = entries[0];
  const unconfirmed = head?.state === 'uncertain';

  return (
    <Trace role="region" aria-label="Message queue" className="rounded-lg border border-border bg-surface px-3 py-2">
      <details className="group/queue" data-slot="trace-collapsible">
        <summary className="w-fit cursor-pointer list-none rounded-md focus-visible:ring-2 focus-visible:ring-ring">
          <TraceLine>
            <TraceIcon><ListTodo /></TraceIcon>
            <TraceTitle role="status">{entries.length} queued{unconfirmed ? ' · Delivery unconfirmed' : queue.reason ? ' · Paused' : ''}</TraceTitle>
            <TraceIcon><ChevronDown className="group-open/queue:rotate-180" /></TraceIcon>
          </TraceLine>
        </summary>
        <div className="mt-2 flex flex-col gap-2">
          {queue.reason && !unconfirmed && (
            <Button size="sm" variant="outline" className="self-start"
              disabled={blocked || head?.state !== 'waiting'}
              onClick={() => void updateQueue({ kind: 'resume' })}>
              Resume queue
            </Button>
          )}
          {queue.reason && <p className="mt-1 text-xs text-muted-foreground">{queue.reason}</p>}
          <ol className="mt-1 flex max-h-36 flex-col gap-1 overflow-y-auto">
            {entries.map((entry, index) => (
              <li key={entry.id} className="rounded border border-border px-2 py-1">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm text-content" title={entry.text}>{entry.text}</span>
                  {entry.state !== 'waiting' && (
                    <span className="text-xs text-muted-foreground">
                      {entry.state === 'dispatching' ? 'Sending…' : 'Delivery unconfirmed'}
                    </span>
                  )}
                  {index === 0 && unconfirmed && (
                    <Button size="sm" disabled={blocked} onClick={() => setRetryId(entry.id)}>
                      Retry
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" disabled={entry.state === 'dispatching' || updating}
                    aria-label={`Remove queued message ${index + 1}`}
                    onClick={() => void updateQueue({ kind: 'cancel', message_id: entry.id })}>
                    <X aria-hidden="true" />
                  </Button>
                </div>
                {!!entry.attachments.length && (
                  <div className="flex flex-wrap gap-1">
                    {entry.attachments.map((image, imageIndex) => (
                      <HistoryAttachment key={image.attachment_id} sessionId={sessionId} image={image}
                        label={`Queued message ${index + 1} image ${imageIndex + 1}`} onSelect={onSelect} />
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </details>
      <ConfirmDialog
        open={unconfirmed && retryId === head.id}
        onOpenChange={(open) => { if (!open) setRetryId(null); }}
        title="Retry this message?"
        description="The agent may have received this message already. Retrying may repeat tool actions, including file changes or commands."
        confirmLabel="Retry message"
        busy={blocked}
        onConfirm={() => {
          if (retryId === null) return;
          setRetryId(null);
          void updateQueue({ kind: 'retry', message_id: retryId });
        }}
      />
    </Trace>
  );
}
