CREATE TABLE IF NOT EXISTS links (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NULL REFERENCES users(id) ON DELETE CASCADE,
    short_link TEXT NOT NULL UNIQUE,
    original_link TEXT NOT NULL,
    click_count INTEGER NOT NULL DEFAULT 0 CHECK (click_count >= 0),
    expires_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    client_ip TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_links_user_id ON links (user_id);
CREATE INDEX IF NOT EXISTS idx_links_client_ip_expires_at
    ON links (client_ip, expires_at)
    WHERE user_id IS NULL;

-- CREATE TABLE links (
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     short_link TEXT NOT NULL UNIQUE,
--     original_link TEXT NOT NULL,
--     click_count INTEGER NOT NULL DEFAULT 0 CHECK (click_count >= 0),
--     expires_at DATETIME NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
-- );