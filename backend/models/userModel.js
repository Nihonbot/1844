// backend/models/userModel.js
const db = require('./db');

const getByUsername = (username) =>
  new Promise((resolve, reject) => {
    db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, row) =>
      err ? reject(err) : resolve(row)
    );
  });

const createUser = (username, passwordHash, role = 'user') =>
  new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)`,
      [username, passwordHash, role],
      function (err) {
        if (err) return reject(err);
        resolve({ id: this.lastID, username, role });
      }
    );
  });

const listUsers = () =>
  new Promise((resolve, reject) => {
    db.all(
      `SELECT id, username, role, created_at FROM users ORDER BY id ASC`,
      [],
      (err, rows) => (err ? reject(err) : resolve(rows))
    );
  });

const updateUser = (id, fields) =>
  new Promise((resolve, reject) => {
    const sets = [];
    const vals = [];
    if (fields.username) {
      sets.push('username = ?');
      vals.push(fields.username);
    }
    if (fields.password_hash) {
      sets.push('password_hash = ?');
      vals.push(fields.password_hash);
    }
    if (fields.role) {
      sets.push('role = ?');
      vals.push(fields.role);
    }
    if (sets.length === 0) return resolve(false);
    vals.push(id);
    db.run(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, vals, function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });

const deleteUser = (id) =>
  new Promise((resolve, reject) => {
    db.run(`DELETE FROM users WHERE id = ?`, [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });

module.exports = {
  getByUsername,
  createUser,
  listUsers,
  updateUser,
  deleteUser,
};
