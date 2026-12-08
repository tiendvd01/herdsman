import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api, errMsg, type SlackTokenStatus } from '@/lib/api';

export const SLACK_LANGUAGE_KEY = 'herdsman.slack.language';

export function slackLanguage() {
  return localStorage.getItem(SLACK_LANGUAGE_KEY) || 'Vietnamese';
}

export function SlackSettingsSection() {
  const qc = useQueryClient();
  const status = useQuery({ queryKey: ['slack-token'], queryFn: api.slackTokenStatus, retry: false });
  const [token, setToken] = useState('');
  const [language, setLanguage] = useState(slackLanguage);
  const save = useMutation({
    mutationFn: () => api.slackTokenSave(token),
    onSuccess: (next) => {
      setToken('');
      qc.setQueryData<SlackTokenStatus>(['slack-token'], next);
    },
  });
  const remove = useMutation({
    mutationFn: api.slackTokenRemove,
    onSettled: () => qc.invalidateQueries({ queryKey: ['slack-token'] }),
  });
  const current = status.data;

  return (
    <div className="flex flex-col gap-6 py-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="slack-token" className="text-sm font-medium">Slack token</label>
        <p id="slack-token-hint" className="text-xs text-muted-foreground">
          A user token (<code>xoxp-</code>) lets Herdsman read the threads you can see. It needs
          <code> channels:history</code>, <code>groups:history</code>, <code>im:history</code>, <code>mpim:history</code> and
          <code> users:read</code>. The token is kept in the Keychain. Without one, Herdsman uses the
          <code> SLACK_MCP_XOXP_TOKEN</code> of a Slack MCP server you added in MCP.
        </p>
        {status.isPending && <p role="status" className="text-xs text-muted-foreground">Checking the Slack token…</p>}
        {status.isError && <p role="alert" className="text-xs text-destructive">{errMsg(status.error)}</p>}
        {current && (
          <p role="status" className={current.error ? 'text-xs text-destructive' : 'text-xs text-muted-foreground'}>
            {!current.source ? 'No Slack token yet.'
              : current.error ? current.error
              : `Signed in as ${current.user ?? 'unknown'} on ${current.team ?? 'Slack'}${current.source.kind === 'mcp' ? ` (token from MCP server “${current.source.server}”)` : ''}.`}
          </p>
        )}
        <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => {
          event.preventDefault();
          if (token.trim()) save.mutate();
        }}>
          <Input id="slack-token" type="password" autoComplete="off" spellCheck={false} aria-describedby="slack-token-hint"
            placeholder={current?.source?.kind === 'settings' ? 'Paste a new token to replace it' : 'xoxp-…'}
            className="w-80" value={token} onChange={(event) => setToken(event.target.value)} />
          <Button type="submit" size="sm" disabled={!token.trim() || save.isPending}>
            {save.isPending ? 'Checking…' : 'Save'}
          </Button>
          {current?.source?.kind === 'settings' && (
            <Button type="button" variant="outline" size="sm" disabled={remove.isPending} onClick={() => remove.mutate()}>
              Remove token
            </Button>
          )}
        </form>
        {save.isError && <p role="alert" className="text-xs text-destructive">{errMsg(save.error)}</p>}
        {remove.isError && <p role="alert" className="text-xs text-destructive">{errMsg(remove.error)}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="slack-language" className="text-sm font-medium">Translate threads into</label>
        <Input id="slack-language" className="w-64" maxLength={40} value={language} onChange={(event) => {
          setLanguage(event.target.value);
          localStorage.setItem(SLACK_LANGUAGE_KEY, event.target.value.trim());
        }} />
      </div>
    </div>
  );
}
