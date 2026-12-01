import { useId, useState } from 'react';
import { MessageCircleQuestion } from 'lucide-react';
import { COLUMN } from '@/components/conversation/MessageList';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { api, errMsg } from '@/lib/api';

export interface UserQuestion {
  id: string;
  question: string;
  options: { label: string; description: string }[];
  multiSelect: boolean;
  isSecret: boolean;
}

type Draft = { selected: string[]; text: string };

export function QuestionCard({ sessionId, requestId, questions, agentName }: {
  sessionId: string;
  requestId: string;
  questions: UserQuestion[];
  agentName: string;
}) {
  const formId = useId();
  const [drafts, setDrafts] = useState<Map<string, Draft>>(() => new Map());
  const [busy, setBusy] = useState(false);

  function setDraft(id: string, draft: Draft) {
    setDrafts((previous) => new Map(previous).set(id, draft));
  }

  const answers = Object.fromEntries(questions.map(({ id }) => {
    const draft = drafts.get(id);
    const text = draft?.text.trim();
    return [id, text ? [text] : draft?.selected ?? []];
  }));
  const complete = questions.length > 0 && Object.values(answers).every((values) => values.length > 0);

  async function respond(decision: 'allow' | 'deny') {
    if (busy || (decision === 'allow' && !complete)) return;
    setBusy(true);
    try {
      await api.sessionPermission(sessionId, requestId, decision, decision === 'allow' ? { answers } : undefined);
    } catch (error) {
      toast(errMsg(error), 'error');
      setBusy(false);
    }
  }

  return (
    <div className={`${COLUMN} min-h-0 shrink overflow-y-auto pb-3`}>
      <form
        aria-labelledby={formId}
        className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 shadow-raised"
        onSubmit={(event) => { event.preventDefault(); void respond('allow'); }}
      >
        <h2 id={formId} className="flex items-center gap-2 text-sm font-medium">
          <MessageCircleQuestion aria-hidden="true" className="size-4 shrink-0 text-primary" />
          {agentName} is asking for your input
        </h2>
        {questions.map(({ id, question, options, multiSelect, isSecret }, index) => {
          const { selected = [], text = '' } = drafts.get(id) ?? {};
          return (
            <fieldset key={id} disabled={busy} className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 break-words text-sm font-medium">{question}</legend>
              {options.map(({ label, description }, optionIndex) => (
                <label key={optionIndex} className="flex cursor-pointer items-start gap-2 rounded-md border border-border px-3 py-2 has-[:checked]:bg-accent">
                  <input
                    type={multiSelect ? 'checkbox' : 'radio'}
                    name={`${formId}-${index}`}
                    checked={selected.includes(label)}
                    className="mt-1 shrink-0 accent-primary focus-visible:ring-2 focus-visible:ring-ring"
                    onChange={(event) => {
                      const next = multiSelect
                        ? event.target.checked ? [...selected, label] : selected.filter((value) => value !== label)
                        : [label];
                      setDraft(id, { selected: next, text: '' });
                    }}
                  />
                  <span className="min-w-0 break-words text-sm">
                    {label}
                    {description && <span className="block text-xs text-muted-foreground">{description}</span>}
                  </span>
                </label>
              ))}
              <label className="flex flex-col gap-1 text-sm">
                {options.length ? 'Custom answer' : 'Your answer'}
                <Input
                  type={isSecret ? 'password' : 'text'}
                  autoComplete="off"
                  value={text}
                  onChange={(event) => setDraft(id, { selected: [], text: event.target.value })}
                />
              </label>
            </fieldset>
          );
        })}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!complete || busy}>Send answers</Button>
          <Button type="button" variant="ghost" disabled={busy} onClick={() => respond('deny')}>Skip</Button>
        </div>
      </form>
    </div>
  );
}
