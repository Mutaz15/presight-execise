import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dataDirectory = process.env.DATA_DIR ?? path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

export const database = new Database(path.join(dataDirectory, 'directory.sqlite'));
database.pragma('journal_mode = WAL');
database.pragma('foreign_keys = ON');

export function initializeDatabase() {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      avatar TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      date_of_birth TEXT NOT NULL CHECK (date(date_of_birth, '+0 days') IS date_of_birth),
      nationality TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hobbies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS user_hobbies (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hobby_id INTEGER NOT NULL REFERENCES hobbies(id) ON DELETE CASCADE,
      PRIMARY KEY (user_id, hobby_id)
    );

    CREATE INDEX IF NOT EXISTS idx_users_name ON users(first_name, last_name);
    CREATE INDEX IF NOT EXISTS idx_users_nationality ON users(nationality);
    CREATE INDEX IF NOT EXISTS idx_user_hobbies_hobby ON user_hobbies(hobby_id, user_id);
  `);
}