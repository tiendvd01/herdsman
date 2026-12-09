-- Workspaces named from the first chat prompt take Claude's generated session title later.
ALTER TABLE workspaces ADD COLUMN name_from_prompt INTEGER NOT NULL DEFAULT 0;
