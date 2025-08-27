// backend/server.js
const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);

// init DB 
require('./models/db');

const { requireAuth, requireAdmin } = require('./middleware/authMiddleware');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { renderAdminDashboardHTML } = require('../Data/webData');

const app = express();

// absolute dirs
const ROOT = __dirname;                    
const PUBLIC_DIR = path.join(ROOT, 'public');   
const PUBLIC_VIEWS = path.join(PUBLIC_DIR, 'views'); 
const JS_DIR = path.join(PUBLIC_DIR, 'js');

const exists = (p) => { try { fs.accessSync(p, fs.constants.R_OK); return true; } catch { return false; } };

// middleware
app.use(express.json());
app.use(
  session({
    store: new SQLiteStore({ db: 'sessions.sqlite3', dir: ROOT }),
    secret: 'replace-this-with-a-strong-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' },
  })
);

// static
app.use('/', express.static(PUBLIC_DIR));
app.use('/js', express.static(JS_DIR));

// APIs
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// Pages
// index
app.get('/', (_req, res) => res.redirect('/index.html'));

// register 
app.get('/register', (_req, res) => {
  const cand1 = path.join(PUBLIC_DIR, 'register.html');
  const cand2 = path.join(PUBLIC_VIEWS, 'register.html');
  if (exists(cand1)) return res.sendFile(cand1);
  if (exists(cand2)) return res.sendFile(cand2);
  return res.status(404).send('register.html not found (looked in /public and /public/views)');
});

// dashboard (auth) 
app.get('/dashboard', requireAuth, (_req, res) => {
  const cand1 = path.join(PUBLIC_DIR, 'dashboard.html');
  const cand2 = path.join(PUBLIC_VIEWS, 'dashboard.html');
  if (exists(cand1)) return res.sendFile(cand1);
  if (exists(cand2)) return res.sendFile(cand2);
  return res.status(404).send('dashboard.html not found (looked in /public and /public/views)');
});

// admin dashboard 
app.get('/data/database', requireAdmin, (_req, res) => {
  res.status(200).send(renderAdminDashboardHTML());
});

// 404
app.use((_req, res) => res.status(404).send('Not found'));

// start
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server listening at http://localhost:' + PORT);
  console.log('PUBLIC_DIR:', PUBLIC_DIR);
  console.log('PUBLIC_VIEWS:', PUBLIC_VIEWS);
});
