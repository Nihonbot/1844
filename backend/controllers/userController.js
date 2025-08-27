// backend/controllers/userController.js
const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');

async function list(req, res) {
  try {
    const rows = await userModel.listUsers();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function create(req, res) {
  try {
    const { username, password, role = 'user' } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'username and password are required' });
    const hash = await bcrypt.hash(password, 10);
    const user = await userModel.createUser(username, hash, role);
    res.status(201).json(user);
  } catch (e) {
    if (e && /UNIQUE/.test(e.message)) return res.status(409).json({ error: 'username already exists' });
    res.status(500).json({ error: e.message });
  }
}

async function update(req, res) {
  try {
    const id = Number(req.params.id);
    const fields = {};
    const { username, password, role } = req.body || {};
    if (username) fields.username = username;
    if (password) fields.password_hash = await bcrypt.hash(password, 10);
    if (role) fields.role = role;
    const changed = await userModel.updateUser(id, fields);
    res.json({ updated: changed });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function remove(req, res) {
  try {
    const id = Number(req.params.id);
    const ok = await userModel.deleteUser(id);
    res.json({ deleted: ok });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

module.exports = { list, create, update, remove };
