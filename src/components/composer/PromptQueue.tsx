// Queue composition adapted from shadcn/ui AI Elements (MIT).
import { ChevronDown, ListTodo, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Trace, TraceIcon, TraceLine, TraceTitle } from '@/components/ui/trace';
import { HistoryImage } from '@/components/conversation/MessageList';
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
  return (
    <Trace role="region" aria-label="Message queue" className="rounded-lg border border-border bg-surface px-3 py-2">
      <details className="group/queue" data-slot="trace-collapsible">
        <summary className="w-fit cursor-pointer list-none rounded-md focus-visible:ring-2 focus-visible:ring-ring">
          <TraceLine>
            <TraceIcon><ListTodo /></TraceIcon>
            <TraceTitle role="status">{queue.entries.length} queued{queue.reason ? ' · Paused' : ''}</TraceTitle>
            <TraceIcon><ChevronDown className="group-open/queue:rotate-180" /></TraceIcon>
          </TraceLine>
        </summary>
        <div className="mt-2 flex flex-col gap-2">
          {queue.reason && (
            <Button size="sm" variant="outline" className="self-start"
              disabled={blocked || queue.entries[0]?.state !== 'waiting'}
              onClick={() => void updateQueue({ kind: 'resume' })}>
              Resume queue
            </Button>
          )}
          {queue.reason && <p className="mt-1 text-xs text-muted-foreground">{queue.reason}</p>}
          <ol className="mt-1 flex max-h-36 flex-col gap-1 overflow-y-auto">
            {queue.entries.map((entry, index) => (
              <li key={entry.id} className="rounded border border-border px-2 py-1">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm text-content" title={entry.text}>{entry.text}</span>
                  {entry.state !== 'waiting' && (
                    <span className="text-xs text-muted-foreground">
                      {entry.state === 'dispatching' ? 'Sending…' : 'Delivery unconfirmed'}
                    </span>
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
                      <HistoryImage key={image.attachment_id} sessionId={sessionId} image={image}
                        label={`Queued message ${index + 1} image ${imageIndex + 1}`} onSelect={onSelect} />
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </details>
    </Trace>
  );
}
