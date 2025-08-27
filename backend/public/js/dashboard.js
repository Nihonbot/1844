// backend/public/js/dashboard.js
import { api, qs } from './functions/helpers.js';

async function init() {
  const me = await api('/api/auth/me').catch(() => null);
  if (!me) return (window.location.href = '/');
  qs('#welcome').textContent = `Welcome, ${me.username} (${me.role})`;

  qs('#logoutBtn').addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/';
  });

  if (me.role === 'admin') {
    // show link to admin dashboard hidden route
    const adminLink = document.createElement('a');
    adminLink.href = '/data/database';
    adminLink.textContent = 'Go to Admin Dashboard';
    adminLink.style.display = 'inline-block';
    adminLink.style.marginTop = '12px';
    qs('#adminLinkHolder').appendChild(adminLink);
  }
}
init();
