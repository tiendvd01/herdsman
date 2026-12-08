-- Notes: one note per local day (YYYY-MM-DD) with the concepts the user learned, written with AI help.
CREATE TABLE notes (
    id TEXT PRIMARY KEY,
    note_date TEXT NOT NULL UNIQUE,
    body TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
);
