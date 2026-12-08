//! Slack threads: follow threads by link, read them, and translate them.
//!
//! The token is a user (`xoxp-`) or bot (`xoxb-`) token saved in Settings, or else the
//! `SLACK_MCP_XOXP_TOKEN` of an MCP server managed by Herdsman. It lives in the Keychain and
//! reaches `curl` through stdin, never argv. Messages are fetched on demand and never stored.
use crate::{
    error::{AppError, AppResult},
    secrets::SecretStore,
    state::AppState,
    store,
};
use rusqlite::{params, Connection};
use serde::Serialize;
use serde_json::Value;
use std::{collections::HashMap, process::Stdio, sync::Arc};
use tokio::io::AsyncWriteExt;

type St<'a> = tauri::State<'a, Arc<AppState>>;

const TOKEN_ACCOUNT: &str = "slack/token";
const MCP_TOKEN_KEY: &str = "SLACK_MCP_XOXP_TOKEN";
const API_BASE: &str = "https://slack.com/api/";

fn error(code: &str, message: impl Into<String>) -> AppError {
    AppError::new(&format!("slack_{code}"), message)
}

fn looks_like_token(value: &str) -> bool {
    value.starts_with("xoxp-") || value.starts_with("xoxb-")
}

/// Where the token comes from, for the Settings page.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TokenSource {
    kind: &'static str,
    /// Name of the MCP server the token is borrowed from.
    server: Option<String>,
}

fn find_token(db: &Connection, secrets: &dyn SecretStore) -> AppResult<Option<(String, TokenSource)>> {
    if let Some(token) = secrets.get(TOKEN_ACCOUNT)?.filter(|t| looks_like_token(t)) {
        return Ok(Some((token, TokenSource { kind: "settings", server: None })));
    }
    let mut stmt = db.prepare("SELECT id, name, env_keys FROM mcp_servers ORDER BY created_at, id")?;
    let servers = stmt
        .query_map([], |row| Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?, row.get::<_, String>(2)?)))?
        .collect::<Result<Vec<_>, _>>()?;
    for (id, name, keys) in servers {
        let keys: Vec<String> = serde_json::from_str(&keys).unwrap_or_default();
        if !keys.iter().any(|key| key == MCP_TOKEN_KEY) {
            continue;
        }
        if let Some(token) = secrets.get(&format!("{id}/env/{MCP_TOKEN_KEY}"))?.filter(|t| looks_like_token(t)) {
            return Ok(Some((token, TokenSource { kind: "mcp", server: Some(name) })));
        }
    }
    Ok(None)
}

fn token(st: &AppState) -> AppResult<String> {
    find_token(&st.db.lock(), &*st.secrets)?
        .map(|(token, _)| token)
        .ok_or_else(|| error("no_token", "Add a Slack token in Settings → Slack."))
}

/// Calls a Slack Web API method with GET query parameters and returns the JSON body.
async fn call(token: &str, method: &str, query: &[(&str, &str)]) -> AppResult<Value> {
    let mut url = format!("{API_BASE}{method}");
    for (i, (key, value)) in query.iter().enumerate() {
        url.push(if i == 0 { '?' } else { '&' });
        url.push_str(key);
        url.push('=');
        url.push_str(&urlencoding(value));
    }
    // curl reads its config from stdin, so the token never shows up in the process list.
    let config = format!("url = \"{url}\"\nheader = \"Authorization: Bearer {token}\"\n");
    let mut child = tokio::process::Command::new("curl")
        .args(["-sS", "--max-time", "20", "-K", "-"])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true)
        .spawn()
        .map_err(|_| error("network", "Could not start curl."))?;
    if let Some(mut stdin) = child.stdin.take() {
        stdin.write_all(config.as_bytes()).await.map_err(|_| error("network", "Could not reach Slack."))?;
    }
    let output = child.wait_with_output().await.map_err(|_| error("network", "Could not reach Slack."))?;
    if !output.status.success() {
        return Err(error("network", "Could not reach Slack. Check your connection."));
    }
    let body: Value =
        serde_json::from_slice(&output.stdout).map_err(|_| error("response", "Slack sent an unexpected response."))?;
    if body["ok"].as_bool() != Some(true) {
        let code = body["error"].as_str().unwrap_or("unknown_error");
        return Err(error("api", api_message(code)));
    }
    Ok(body)
}

fn api_message(code: &str) -> String {
    match code {
        "invalid_auth" | "not_authed" | "token_revoked" | "token_expired" | "account_inactive" => {
            "The Slack token is not valid. Update it in Settings → Slack.".into()
        }
        "channel_not_found" | "thread_not_found" | "not_in_channel" => {
            "Slack could not find this thread, or the token cannot see its channel.".into()
        }
        "missing_scope" => "The Slack token is missing a scope (needs channels:history, groups:history, im:history, mpim:history, users:read).".into(),
        "ratelimited" => "Slack is rate limiting requests. Try again in a minute.".into(),
        other => format!("Slack returned an error: {other}"),
    }
}

fn urlencoding(value: &str) -> String {
    value
        .bytes()
        .map(|b| match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => (b as char).to_string(),
            _ => format!("%{b:02X}"),
        })
        .collect()
}

/// `https://<team>.slack.com/archives/<channel>/p<16 digits>[?thread_ts=…]` → (channel, thread ts).
pub fn parse_link(link: &str) -> Option<(String, String)> {
    let link = link.trim();
    let rest = link.strip_prefix("https://")?;
    let (host, rest) = rest.split_once('/')?;
    if !(host == "slack.com" || host.ends_with(".slack.com")) {
        return None;
    }
    let rest = rest.strip_prefix("archives/")?;
    let (path, query) = rest.split_once('?').unwrap_or((rest, ""));
    let mut parts = path.trim_end_matches('/').split('/');
    let channel = parts.next()?;
    let message = parts.next()?.strip_prefix('p')?;
    if parts.next().is_some()
        || channel.is_empty()
        || !channel.bytes().all(|b| b.is_ascii_alphanumeric())
        || message.len() != 16
        || !message.bytes().all(|b| b.is_ascii_digit())
    {
        return None;
    }
    let thread_ts = query
        .split('&')
        .find_map(|pair| pair.strip_prefix("thread_ts="))
        .map(|ts| ts.replace("%2E", ".").replace("%2e", "."))
        .filter(|ts| valid_ts(ts));
    let ts = thread_ts.unwrap_or_else(|| format!("{}.{}", &message[..10], &message[10..]));
    Some((channel.to_owned(), ts))
}

fn valid_ts(ts: &str) -> bool {
    matches!(ts.split_once('.'), Some((a, b)) if !a.is_empty() && !b.is_empty()
        && a.bytes().all(|c| c.is_ascii_digit()) && b.bytes().all(|c| c.is_ascii_digit()))
}

fn title_from(text: &str) -> String {
    let line = text.lines().map(str::trim).find(|line| !line.is_empty()).unwrap_or("Slack thread");
    let mut title: String = line.chars().take(80).collect();
    if line.chars().count() > 80 {
        title.push('…');
    }
    title
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SlackThread {
    id: String,
    channel: String,
    ts: String,
    url: String,
    title: String,
    created_at: i64,
}

fn list(db: &Connection) -> AppResult<Vec<SlackThread>> {
    let mut stmt = db.prepare("SELECT id, channel, ts, url, title, created_at FROM slack_threads ORDER BY created_at DESC")?;
    let rows = stmt
        .query_map([], |row| {
            Ok(SlackThread {
                id: row.get(0)?,
                channel: row.get(1)?,
                ts: row.get(2)?,
                url: row.get(3)?,
                title: row.get(4)?,
                created_at: row.get(5)?,
            })
        })?
        .collect::<Result<Vec<_>, _>>()?;
    Ok(rows)
}

fn get(db: &Connection, id: &str) -> AppResult<SlackThread> {
    list(db)?.into_iter().find(|thread| thread.id == id).ok_or_else(|| error("not_found", "This thread was removed."))
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SlackMessage {
    ts: String,
    user: Option<String>,
    author: String,
    text: String,
}

/// Every reply of a thread, oldest first, with author names resolved.
async fn fetch_messages(token: &str, channel: &str, ts: &str) -> AppResult<Vec<SlackMessage>> {
    let mut raw = Vec::new();
    let mut cursor = String::new();
    for _ in 0..10 {
        let mut query = vec![("channel", channel), ("ts", ts), ("limit", "200")];
        if !cursor.is_empty() {
            query.push(("cursor", &cursor));
        }
        let body = call(token, "conversations.replies", &query).await?;
        raw.extend(body["messages"].as_array().cloned().unwrap_or_default());
        cursor = body["response_metadata"]["next_cursor"].as_str().unwrap_or_default().to_owned();
        if cursor.is_empty() {
            break;
        }
    }
    let mut names: HashMap<String, String> = HashMap::new();
    for message in &raw {
        let Some(user) = message["user"].as_str() else { continue };
        if names.contains_key(user) {
            continue;
        }
        let name = match call(token, "users.info", &[("user", user)]).await {
            Ok(body) => {
                let profile = &body["user"]["profile"];
                [&profile["display_name"], &profile["real_name"], &body["user"]["name"]]
                    .iter()
                    .filter_map(|v| v.as_str())
                    .find(|v| !v.is_empty())
                    .unwrap_or(user)
                    .to_owned()
            }
            Err(_) => user.to_owned(),
        };
        names.insert(user.to_owned(), name);
    }
    Ok(raw
        .iter()
        .map(|message| {
            let user = message["user"].as_str().map(str::to_owned);
            let author = user
                .as_ref()
                .and_then(|u| names.get(u).cloned())
                .or_else(|| message["username"].as_str().map(str::to_owned))
                .or_else(|| message["bot_profile"]["name"].as_str().map(str::to_owned))
                .unwrap_or_else(|| "Unknown".into());
            SlackMessage {
                ts: message["ts"].as_str().unwrap_or_default().to_owned(),
                text: replace_mentions(message["text"].as_str().unwrap_or_default(), &names),
                user,
                author,
            }
        })
        .collect())
}

/// `<@U123>` → `@name`, `<url|label>` → `label (url)`, and Slack's HTML escapes back to text.
fn replace_mentions(text: &str, names: &HashMap<String, String>) -> String {
    let mut out = String::new();
    let mut rest = text;
    while let Some(start) = rest.find('<') {
        out.push_str(&rest[..start]);
        let Some(end) = rest[start..].find('>') else {
            out.push_str(&rest[start..]);
            rest = "";
            break;
        };
        let inner = &rest[start + 1..start + end];
        let (target, label) = inner.split_once('|').unwrap_or((inner, ""));
        if let Some(user) = target.strip_prefix('@') {
            out.push('@');
            out.push_str(if label.is_empty() { names.get(user).map(String::as_str).unwrap_or(user) } else { label });
        } else if let Some(channel) = target.strip_prefix('#') {
            out.push('#');
            out.push_str(if label.is_empty() { channel } else { label });
        } else if let Some(special) = target.strip_prefix('!') {
            out.push('@');
            out.push_str(if label.is_empty() { special.split('^').next().unwrap_or(special) } else { label });
        } else if label.is_empty() {
            out.push_str(target);
        } else {
            out.push_str(&format!("{label} ({target})"));
        }
        rest = &rest[start + end + 1..];
    }
    out.push_str(rest);
    out.replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TokenStatus {
    source: Option<TokenSource>,
    team: Option<String>,
    user: Option<String>,
    error: Option<String>,
}

async fn status_for(token: Option<(String, TokenSource)>) -> TokenStatus {
    let Some((token, source)) = token else {
        return TokenStatus { source: None, team: None, user: None, error: None };
    };
    match call(&token, "auth.test", &[]).await {
        Ok(body) => TokenStatus {
            source: Some(source),
            team: body["team"].as_str().map(str::to_owned),
            user: body["user"].as_str().map(str::to_owned),
            error: None,
        },
        Err(e) => TokenStatus { source: Some(source), team: None, user: None, error: Some(e.message) },
    }
}

#[tauri::command]
pub async fn slack_token_status(st: St<'_>) -> AppResult<TokenStatus> {
    let token = find_token(&st.db.lock(), &*st.secrets)?;
    Ok(status_for(token).await)
}

/// Checks the token with Slack before saving it, so a typo never replaces a working token.
#[tauri::command]
pub async fn slack_token_save(st: St<'_>, token: String) -> AppResult<TokenStatus> {
    let token = token.trim().to_owned();
    if !looks_like_token(&token) {
        return Err(error("invalid_token", "Slack tokens start with xoxp- or xoxb-."));
    }
    let status = status_for(Some((token.clone(), TokenSource { kind: "settings", server: None }))).await;
    if let Some(message) = status.error {
        return Err(error("invalid_token", message));
    }
    st.secrets.set(TOKEN_ACCOUNT, &token)?;
    Ok(status)
}

#[tauri::command]
pub async fn slack_token_remove(st: St<'_>) -> AppResult<()> {
    st.secrets.delete(TOKEN_ACCOUNT)
}

#[tauri::command]
pub fn slack_threads(st: St<'_>) -> AppResult<Vec<SlackThread>> {
    list(&st.db.lock())
}

#[tauri::command]
pub async fn slack_thread_add(st: St<'_>, link: String) -> AppResult<SlackThread> {
    let (channel, ts) = parse_link(&link)
        .ok_or_else(|| error("invalid_link", "Paste a Slack message link (https://….slack.com/archives/…/p…)."))?;
    if let Some(existing) = list(&st.db.lock())?.into_iter().find(|t| t.channel == channel && t.ts == ts) {
        return Ok(existing);
    }
    let token = token(&st)?;
    let messages = fetch_messages(&token, &channel, &ts).await?;
    let first = messages.first().ok_or_else(|| error("not_found", "This thread has no messages."))?;
    let thread = SlackThread {
        id: store::new_id(),
        title: title_from(&first.text),
        url: link.trim().to_owned(),
        channel,
        ts,
        created_at: store::now_ms(),
    };
    st.db.lock().execute(
        "INSERT OR IGNORE INTO slack_threads (id, channel, ts, url, title, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        params![thread.id, thread.channel, thread.ts, thread.url, thread.title, thread.created_at],
    )?;
    Ok(thread)
}

#[tauri::command]
pub fn slack_thread_remove(st: St<'_>, id: String) -> AppResult<()> {
    st.db.lock().execute("DELETE FROM slack_threads WHERE id = ?1", [id])?;
    Ok(())
}

#[tauri::command]
pub async fn slack_thread_messages(st: St<'_>, id: String) -> AppResult<Vec<SlackMessage>> {
    let thread = get(&st.db.lock(), &id)?;
    let token = token(&st)?;
    fetch_messages(&token, &thread.channel, &thread.ts).await
}

/// Translates each text with a one-shot `claude -p` run; returns them in the same order.
#[tauri::command]
pub async fn slack_translate(texts: Vec<String>, language: String) -> AppResult<Vec<String>> {
    let language = language.trim();
    if texts.is_empty() {
        return Ok(Vec::new());
    }
    if language.is_empty() || language.chars().count() > 40 {
        return Err(error("translate", "Choose a target language."));
    }
    let input = serde_json::to_string(&texts).unwrap_or_default();
    let prompt = format!(
        "Translate each string in the JSON array on stdin into {language}. Keep names, @mentions, code, URLs \
         and Slack formatting unchanged. If a string is already in {language}, return it as is. Reply with \
         only a JSON array of strings, one per input string, in the same order, and nothing else."
    );
    let mut child = tokio::process::Command::new("claude")
        .args(["-p", &prompt, "--model", "haiku", "--output-format", "text"])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .kill_on_drop(true)
        .spawn()
        .map_err(|_| error("translate", "Could not start Claude Code. Is the claude CLI installed?"))?;
    if let Some(mut stdin) = child.stdin.take() {
        stdin.write_all(input.as_bytes()).await.map_err(|_| error("translate", "Could not run the translation."))?;
    }
    let output = tokio::time::timeout(std::time::Duration::from_secs(180), child.wait_with_output())
        .await
        .map_err(|_| error("translate", "The translation took too long."))?
        .map_err(|_| error("translate", "Could not run the translation."))?;
    if !output.status.success() {
        return Err(error("translate", "Claude Code could not translate the thread."));
    }
    parse_translation(&String::from_utf8_lossy(&output.stdout), texts.len())
        .ok_or_else(|| error("translate", "The translation came back in an unexpected format."))
}

fn parse_translation(output: &str, expected: usize) -> Option<Vec<String>> {
    let start = output.find('[')?;
    let end = output.rfind(']')?;
    let list: Vec<String> = serde_json::from_str(output.get(start..=end)?).ok()?;
    (list.len() == expected).then_some(list)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::secrets::MemorySecrets;

    #[test]
    fn parses_thread_links() {
        assert_eq!(
            parse_link("https://acme.slack.com/archives/C01AB2CD/p1700000000123456"),
            Some(("C01AB2CD".into(), "1700000000.123456".into()))
        );
        assert_eq!(
            parse_link("https://acme.slack.com/archives/C01AB2CD/p1700000999000001?thread_ts=1700000000.123456&cid=C01AB2CD"),
            Some(("C01AB2CD".into(), "1700000000.123456".into()))
        );
        assert_eq!(parse_link("https://evil.example.com/archives/C1/p1700000000123456"), None);
        assert_eq!(parse_link("https://acme.slack.com/archives/C1/p123"), None);
        assert_eq!(parse_link("not a link"), None);
    }

    #[test]
    fn rewrites_slack_markup() {
        let names = HashMap::from([("U1".to_string(), "An".to_string())]);
        assert_eq!(
            replace_mentions("hi <@U1>, see <https://x.dev|docs> &amp; <#C1|general> &lt;3", &names),
            "hi @An, see docs (https://x.dev) & #general <3"
        );
    }

    #[test]
    fn titles_and_translations() {
        assert_eq!(title_from("\n  Hello there\nmore"), "Hello there");
        assert_eq!(parse_translation("Sure:\n[\"a\", \"b\"]", 2), Some(vec!["a".into(), "b".into()]));
        assert_eq!(parse_translation("[\"a\"]", 2), None);
    }

    #[test]
    fn prefers_the_settings_token_then_an_mcp_server_token() {
        let db = store::open_memory().unwrap();
        let secrets = MemorySecrets::default();
        assert_eq!(find_token(&db, &secrets).unwrap(), None);
        db.execute(
            "INSERT INTO mcp_servers (id, name, transport, env_keys, created_at, updated_at) VALUES ('s1', 'slack', 'stdio', ?1, 0, 0)",
            [format!("[\"{MCP_TOKEN_KEY}\"]")],
        )
        .unwrap();
        secrets.set(&format!("s1/env/{MCP_TOKEN_KEY}"), "xoxp-mcp").unwrap();
        let (token, source) = find_token(&db, &secrets).unwrap().unwrap();
        assert_eq!((token.as_str(), source.kind, source.server.as_deref()), ("xoxp-mcp", "mcp", Some("slack")));
        secrets.set(TOKEN_ACCOUNT, "xoxp-own").unwrap();
        assert_eq!(find_token(&db, &secrets).unwrap().unwrap().0, "xoxp-own");
    }
}
