-- Table definitions. "IF NOT EXISTS" makes it safe to run on every start.
-- The CHECK rules make the database itself refuse invalid values.

CREATE TABLE IF NOT EXISTS history (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    text        TEXT NOT NULL,                                   -- recognised text (English)
    language    TEXT NOT NULL CHECK (language IN ('en', 'ml', 'hi', 'ta')),
    mode        TEXT NOT NULL CHECK (mode IN ('demo', 'model')), -- how it was recognised
    created_at  TEXT NOT NULL                                    -- UTC time, ISO format
);
