import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('workshop', 'hackathon', 'tech-talk', 'study-jam', 'cloud-lab', 'community')
  ),
  mode TEXT NOT NULL CHECK (
    mode IN ('in-person', 'online', 'hybrid')
  ),
  venue TEXT NOT NULL,
  speaker TEXT NOT NULL DEFAULT '',
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  meetup_url TEXT NOT NULL,
  banner_url TEXT NOT NULL DEFAULT '',
  banner_public_id TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]',
  capacity INTEGER,
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (end_time > start_time)
);

CREATE INDEX IF NOT EXISTS idx_events_published_schedule
  ON events (is_published, start_time, end_time);

CREATE INDEX IF NOT EXISTS idx_events_category_mode
  ON events (category, mode);

CREATE INDEX IF NOT EXISTS idx_events_featured
  ON events (is_featured, start_time);

CREATE TABLE IF NOT EXISTS team_applications (
  id TEXT PRIMARY KEY,
  tally_submission_id TEXT UNIQUE,
  roll_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  section TEXT NOT NULL,
  year TEXT NOT NULL CHECK (
    year IN ('1st Year', '2nd Year', '3rd Year', '4th Year')
  ),
  branch TEXT NOT NULL CHECK (
    branch IN ('Mechanical', 'Civil', 'CSE', 'EEE', 'ECE', 'AI&DS', 'AI&ML')
  ),
  skills TEXT NOT NULL DEFAULT '[]',
  github_url TEXT NOT NULL,
  linkedin_url TEXT NOT NULL DEFAULT '',
  resume_url TEXT NOT NULL,
  resume_public_id TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'web' CHECK (source IN ('web', 'tally')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'shortlisted', 'accepted', 'rejected')
  ),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_team_apps_status_created
  ON team_applications (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_team_apps_branch_year
  ON team_applications (branch, year);

CREATE INDEX IF NOT EXISTS idx_team_apps_roll
  ON team_applications (roll_number);
`;

export function createDatabase(dbPath, logger) {
  if (dbPath !== ":memory:") {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);

  if (dbPath !== ":memory:") {
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA synchronous = NORMAL;");
    db.exec("PRAGMA mmap_size = 67108864;");
  }
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA cache_size = -16000;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("PRAGMA temp_store = MEMORY;");

  db.exec(SCHEMA_SQL);

  // Idempotent column migration for existing SQLite databases
  const columns = db.prepare("PRAGMA table_info(events)").all();
  const hasBannerPublicId = columns.some((c) => c.name === "banner_public_id");
  if (!hasBannerPublicId) {
    db.exec(
      "ALTER TABLE events ADD COLUMN banner_public_id TEXT NOT NULL DEFAULT '';"
    );
  }

  const appColumns = db.prepare("PRAGMA table_info(team_applications)").all();
  if (!appColumns.some((c) => c.name === "email")) {
    db.exec(
      "ALTER TABLE team_applications ADD COLUMN email TEXT NOT NULL DEFAULT '';"
    );
  }
  if (!appColumns.some((c) => c.name === "phone")) {
    db.exec(
      "ALTER TABLE team_applications ADD COLUMN phone TEXT NOT NULL DEFAULT '';"
    );
  }

  logger?.info("Database initialized", {
    storage: dbPath === ":memory:" ? "memory" : "sqlite-wal",
  });

  return db;
}
