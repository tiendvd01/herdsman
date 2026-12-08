-- Slack threads the user follows. Messages are fetched from Slack on demand; the token lives in the Keychain.
CREATE TABLE slack_threads (
    id TEXT PRIMARY KEY,
    channel TEXT NOT NULL,
    ts TEXT NOT NULL,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (channel, ts)
);
