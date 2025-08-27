// backend/models/db.js
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, '..', 'database.sqlite3');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite:', err.message);
  } else {
    console.log('SQLite connected:', DB_PATH);
  }
});

// init tables and seed admin
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('user','admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ensure admin exists
  const bcrypt = require('bcryptjs');
  const adminUser = 'Nisz';
  const adminPass = 'N1SZ7R4L.';
  const hash = bcrypt.hashSync(adminPass, 10);

  db.run(
    `INSERT OR IGNORE INTO users (username, password_hash, role) VALUES (?, ?, 'admin')`,
    [adminUser, hash],
    (err2) => {
      if (err2) console.error('Admin seed error:', err2.message);
    }
  );
});

module.exports = db;
