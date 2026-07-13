CREATE TABLE IF NOT EXISTS participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  airfield_code TEXT NOT NULL,
  cruise_speed INTEGER NOT NULL DEFAULT 100,
  max_minutes INTEGER NOT NULL DEFAULT 90,
  grass_ok INTEGER NOT NULL DEFAULT 1,
  hard_required INTEGER NOT NULL DEFAULT 0,
  fuel_required INTEGER NOT NULL DEFAULT 0,
  cafe_important INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fingerprint TEXT
);
CREATE INDEX IF NOT EXISTS idx_participants_created_at ON participants(created_at);
CREATE INDEX IF NOT EXISTS idx_participants_fingerprint ON participants(fingerprint);
