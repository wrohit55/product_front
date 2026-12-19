// Creates or resets the owner account: username "admin", email "rohit@gmail.com", password "rohytt99".
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import path from "node:path";

const db = new DatabaseSync(path.join(process.cwd(), "data", "portfolio.db"));
db.exec(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'viewer', verified INTEGER NOT NULL DEFAULT 0,
  verify_token TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`);
const hash = bcrypt.hashSync("rohytt99", 10);
const existing = db.prepare("SELECT id FROM users WHERE username = 'admin'").get();
if (existing) {
  db.prepare("UPDATE users SET email = 'rohit@gmail.com', password_hash = ?, role = 'owner', verified = 1, verify_token = NULL WHERE id = ?").run(hash, existing.id);
  console.log("admin updated");
} else {
  db.prepare("INSERT INTO users (username, email, password_hash, role, verified) VALUES ('admin', 'rohit@gmail.com', ?, 'owner', 1)").run(hash);
  console.log("admin created");
}
