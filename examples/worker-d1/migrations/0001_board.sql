CREATE TABLE dishes (
  id TEXT PRIMARY KEY,
  dish TEXT NOT NULL,
  nickname TEXT CHECK (length(nickname) BETWEEN 1 AND 24),
  owner_hash TEXT,
  version INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL DEFAULT 0,
  claims INTEGER NOT NULL DEFAULT 0,
  CHECK ((nickname IS NULL) = (owner_hash IS NULL))
);

INSERT INTO dishes(id, dish) VALUES
  ('bread', 'Sourdough bread'), ('salad', 'Garden salad'),
  ('pasta', 'Baked pasta'), ('tea', 'Iced tea'),
  ('pie', 'Apple pie'), ('berries', 'Fresh berries');
