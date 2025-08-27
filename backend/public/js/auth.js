// backend/public/js/auth.js
import { api, qs } from './functions/helpers.js';

async function init() {
  const loginForm = qs('#loginForm');
  const regForm = qs('#registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = qs('#loginUsername').value.trim();
      const password = qs('#loginPassword').value;
      try {
        await api('/api/auth/login', { method: 'POST', body: { username, password } });
        window.location.href = '/dashboard';
      } catch (err) {
        qs('#loginError').textContent = err.message;
      }
    });
  }

  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = qs('#regUsername').value.trim();
      const password = qs('#regPassword').value;
      try {
        await api('/api/auth/register', { method: 'POST', body: { username, password } });
        window.location.href = '/';
      } catch (err) {
        qs('#registerError').textContent = err.message;
      }
    });
  }
}
init();
