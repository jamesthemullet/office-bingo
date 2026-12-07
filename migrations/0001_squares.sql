-- Squares: every Square in the Pool, and every Suggestion not yet in it.
CREATE TABLE squares (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  -- Normalised text (lower-cased, punctuation stripped), used to spot duplicates.
  text_key TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('commute', 'office')),
  -- 'suggestion' = voting open, 'pool' = dealt onto Cards, 'dropped' = reached the drop Score.
  status TEXT NOT NULL DEFAULT 'suggestion' CHECK (status IN ('suggestion', 'pool', 'dropped')),
  score INTEGER NOT NULL DEFAULT 0,
  -- The Player who made the Suggestion. NULL for starter Squares.
  suggested_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  -- Set when the Square joins the Pool.
  approved_at TEXT
);

CREATE INDEX squares_status_category ON squares (status, category);

-- Audience: one row per Commute Mode or Job Type, or 'any'.
CREATE TABLE square_audiences (
  square_id INTEGER NOT NULL REFERENCES squares (id) ON DELETE CASCADE,
  audience TEXT NOT NULL CHECK (audience IN (
    'any',
    'Train or Tube', 'Bus', 'Car', 'Bike', 'Walk',
    'Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Customer support',
    'Finance', 'HR / People', 'Operations', 'Management', 'Other'
  )),
  PRIMARY KEY (square_id, audience)
);

-- One vote per Player per Suggestion: 1, 0 or -1.
CREATE TABLE votes (
  square_id INTEGER NOT NULL REFERENCES squares (id) ON DELETE CASCADE,
  player_id TEXT NOT NULL,
  value INTEGER NOT NULL CHECK (value IN (-1, 0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (square_id, player_id)
);
