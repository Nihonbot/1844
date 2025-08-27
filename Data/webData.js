// Data/webData.js

function renderAdminDashboardHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Admin Dashboard</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />

</head>
<body>
  <header>
    <h1>Admin Dashboard</h1>
    <div>
      <a href="/dashboard" class="muted">Back</a>
      <button id="logoutBtn">Logout</button>
    </div>
  </header>

  <section>
    <h2>Users</h2>
    <form id="addUserForm">
      <input id="newUsername" placeholder="username" required />
      <input id="newPassword" type="password" placeholder="password" required />
      <select id="newRole">
        <option value="user">user</option>
        <option value="admin">admin</option>
      </select>
      <button type="submit">Add</button>
    </form>

    <table>
      <thead>
        <tr><th>ID</th><th>Username</th><th>Role</th><th>Created</th><th>Actions</th></tr>
      </thead>
      <tbody id="usersBody"></tbody>
    </table>
  </section>

  <!-- Inline admin logic (Option A) -->
  <script type="module">
    import { api, qs, qsa } from '/js/functions/helpers.js';

    async function loadUsers() {
      const tbody = qs('#usersBody');
      tbody.innerHTML = '<tr><td colspan="5">Loading…</td></tr>';
      try {
        const list = await api('/api/users');
        tbody.innerHTML = '';
        for (const u of list) {
          const tr = document.createElement('tr');
          tr.innerHTML = \`
            <td>\${u.id}</td>
            <td><input class="u-name" value="\${u.username}"></td>
            <td>
              <select class="u-role">
                <option value="user" \${u.role === 'user' ? 'selected' : ''}>user</option>
                <option value="admin" \${u.role === 'admin' ? 'selected' : ''}>admin</option>
              </select>
            </td>
            <td>\${new Date(u.created_at).toLocaleString()}</td>
            <td>
              <button class="save" data-id="\${u.id}">Save</button>
              <button class="del" data-id="\${u.id}">Delete</button>
            </td>
          \`;
          tbody.appendChild(tr);
        }

        qsa('button.save').forEach((btn) =>
          btn.addEventListener('click', async (e) => {
            const id = Number(e.currentTarget.dataset.id);
            const row = e.currentTarget.closest('tr');
            const username = row.querySelector('.u-name').value.trim();
            const role = row.querySelector('.u-role').value;
            try {
              await api(\`/api/users/\${id}\`, { method: 'PUT', body: { username, role } });
              await loadUsers();
            } catch (err) {
              alert(err.message);
            }
          })
        );

        qsa('button.del').forEach((btn) =>
          btn.addEventListener('click', async (e) => {
            const id = Number(e.currentTarget.dataset.id);
            if (!confirm('Delete user #' + id + '?')) return;
            try {
              await api(\`/api/users/\${id}\`, { method: 'DELETE' });
              await loadUsers();
            } catch (err) {
              alert(err.message);
            }
          })
        );
      } catch (err) {
        tbody.innerHTML = \`<tr><td colspan="5">\${err.message}</td></tr>\`;
      }
    }

    async function createUserFlow() {
      const form = qs('#addUserForm');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = qs('#newUsername').value.trim();
        const password = qs('#newPassword').value;
        const role = qs('#newRole').value;
        try {
          await api('/api/users', { method: 'POST', body: { username, password, role } });
          form.reset();
          await loadUsers();
        } catch (err) {
          alert(err.message);
        }
      });
    }

    async function init() {
      await loadUsers();
      await createUserFlow();
      qs('#logoutBtn').addEventListener('click', async () => {
        await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
        window.location.href = '/';
      });
    }
    init();
  </script>
</body>
</html>`;
}

module.exports = { renderAdminDashboardHTML };
