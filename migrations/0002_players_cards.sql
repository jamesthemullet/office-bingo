-- Players: anonymous, known only by the ID in their cookie.
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  -- JSON array of Commute Modes, e.g. ["Train or Tube","Bus"]. At least one.
  commute_modes TEXT NOT NULL CHECK (json_valid(commute_modes) AND json_array_length(commute_modes) >= 1),
  job_type TEXT NOT NULL CHECK (job_type IN (
    'Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Customer support',
    'Finance', 'HR / People', 'Operations', 'Management', 'Other'
  )),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Cards: one per Player per day, fixed once dealt.
CREATE TABLE cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL REFERENCES players (id) ON DELETE CASCADE,
  -- The Player's local date, YYYY-MM-DD.
  date TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  -- JSON array of the 8 Square IDs in grid order (cells 0-8, skipping the Free Square at cell 4).
  square_ids TEXT NOT NULL CHECK (json_valid(square_ids) AND json_array_length(square_ids) = 8),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (player_id, date)
);

-- Marks: a ticked cell on a Card. The Free Square (cell 4) is always marked and not stored.
CREATE TABLE marks (
  card_id INTEGER NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
  cell INTEGER NOT NULL CHECK (cell BETWEEN 0 AND 8 AND cell != 4),
  marked_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (card_id, cell)
);
