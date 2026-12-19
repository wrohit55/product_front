import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { mkdirSync } from "node:fs";

const globalForDb = globalThis as unknown as { __db?: DatabaseSync };

function open(): DatabaseSync {
  const dir = path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true }); // SQLite won't create the folder itself (fresh clones, CI builds)
  const db = new DatabaseSync(path.join(dir, "portfolio.db"));
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer',
      verified INTEGER NOT NULL DEFAULT 0,
      verify_token TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      cover_image TEXT,
      is_published INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      client_industry TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      result TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '',
      project_url TEXT NOT NULL DEFAULT '',
      year INTEGER NOT NULL,
      cover_image TEXT,
      reel_video TEXT,
      portfolio_file TEXT,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // Migrations for databases created before these columns existed.
  const postCols = (db.prepare("PRAGMA table_info(posts)").all() as { name: string }[]).map((c) => c.name);
  if (!postCols.includes("author")) db.exec("ALTER TABLE posts ADD COLUMN author TEXT NOT NULL DEFAULT ''");
  if (!postCols.includes("meta_description")) db.exec("ALTER TABLE posts ADD COLUMN meta_description TEXT NOT NULL DEFAULT ''");
  if (!postCols.includes("updated_at")) db.exec("ALTER TABLE posts ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''");

  // A project can have many reels. projects.reel_video is the old single-reel column:
  // move any value still in it into the reels table, then leave it empty.
  db.exec(`
    CREATE TABLE IF NOT EXISTS reels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL,
      video TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS reels_project ON reels(project_id);
    INSERT INTO reels (project_id, video)
      SELECT id, reel_video FROM projects WHERE reel_video IS NOT NULL AND reel_video != '';
    UPDATE projects SET reel_video = NULL WHERE reel_video IS NOT NULL;
  `);
  return db;
}

export const db: DatabaseSync = globalForDb.__db ?? open();
if (process.env.NODE_ENV !== "production") globalForDb.__db = db;
