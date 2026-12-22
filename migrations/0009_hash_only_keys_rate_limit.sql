-- Hash-only Muse keys: erase any reversible key copies stored by older
-- versions. Keys keep working via key_hash; a lost key is rotated, not read.
UPDATE muses SET key_box=NULL WHERE key_box IS NOT NULL;

-- Sender identity on jobs for per-sender rate limiting and queue caps.
ALTER TABLE jobs ADD COLUMN from_id INTEGER;
CREATE INDEX jobs_rate ON jobs(muse_id,from_id,created);
