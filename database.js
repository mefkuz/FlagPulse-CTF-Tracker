const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'ctf_tracker.db');

let db = null;

async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Rules table
  db.run(`
    CREATE TABLE IF NOT EXISTS rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trigger_text TEXT NOT NULL,
      response_text TEXT NOT NULL,
      match_type TEXT NOT NULL DEFAULT 'exact',
      specific_user_id TEXT DEFAULT NULL,
      specific_user_name TEXT DEFAULT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    )
  `);

  // Messages table
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      discord_user_id TEXT NOT NULL,
      discord_username TEXT NOT NULL,
      discord_display_name TEXT,
      discord_avatar_url TEXT,
      discord_banner_url TEXT,
      discord_accent_color TEXT,
      discord_created_at TEXT,
      message_content TEXT NOT NULL,
      bot_response TEXT,
      matched_rule_id INTEGER,
      timestamp DATETIME DEFAULT (datetime('now')),
      FOREIGN KEY (matched_rule_id) REFERENCES rules(id) ON DELETE SET NULL
    )
  `);

  // Migration for existing tables
  const columnsToAdd = [
    'ALTER TABLE messages ADD COLUMN discord_banner_url TEXT',
    'ALTER TABLE messages ADD COLUMN discord_accent_color TEXT',
    'ALTER TABLE messages ADD COLUMN discord_created_at TEXT'
  ];

  for (const colSql of columnsToAdd) {
    try { db.run(colSql); } catch (e) {}
  }

  // Sessions table
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      created_at DATETIME DEFAULT (datetime('now')),
      expires_at DATETIME NOT NULL
    )
  `);

  // Settings table for announcement channels and custom templates
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  // Set default settings if not exists
  const defaultSettings = [
    ['announcement_channel_id', ''],
    ['announce_first_enabled', '1'],
    ['announce_first_msg', '🎉 {user}, "{rule}" kuralını 1. olarak çözdü! 🥇'],
    ['announce_second_enabled', '1'],
    ['announce_second_msg', '🥈 {user}, "{rule}" kuralını 2. olarak çözdü!'],
    ['announce_third_enabled', '1'],
    ['announce_third_msg', '🥉 {user}, "{rule}" kuralını 3. olarak çözdü!'],
    ['language', 'tr']
  ];

  for (const [k, v] of defaultSettings) {
    const exists = dbGet('SELECT key FROM settings WHERE key = ?', [k]);
    if (!exists) {
      dbRun('INSERT INTO settings (key, value) VALUES (?, ?)', [k, v]);
    }
  }

  saveDb();
  return db;
}

function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

function getDb() {
  return db;
}

function dbAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function dbGet(sql, params = []) {
  const rows = dbAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function dbRun(sql, params = []) {
  db.run(sql, params);
  saveDb();
  let lastId = null;
  try {
    const res = dbGet('SELECT last_insert_rowid() as id');
    if (res && res.id !== undefined) lastId = res.id;
  } catch (e) {}
  return { lastInsertRowid: lastId };
}

module.exports = { initDatabase, getDb, dbAll, dbGet, dbRun, saveDb };
