// backend/controllers/authController.js
const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');

async function register(req, res) {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'username and password are required' });
    const existing = await userModel.getByUsername(username);
    if (existing) return res.status(409).json({ error: 'username already exists' });
    const hash = await bcrypt.hash(password, 10);
    const user = await userModel.createUser(username, hash, 'user');
    res.status(201).json({ id: user.id, username: user.username, role: user.role });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'username and password are required' });
    const user = await userModel.getByUsername(username);
    if (!user) return res.status(401).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });

    req.session.user = { id: user.id, username: user.username, role: user.role };
    res.json({ message: 'ok', user: req.session.user });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

function me(req, res) {
  if (!req.session || !req.session.user) return res.json(null);
  res.json(req.session.user);
}

function logout(req, res) {
  req.session.destroy(() => {
    res.json({ message: 'logged out' });
  });
}

module.exports = { register, login, logout, me };
