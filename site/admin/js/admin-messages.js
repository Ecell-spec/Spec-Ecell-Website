/* ======================================================================
   Admin CMS — Contacts / Messages Section Logic
   ====================================================================== */

import { getAll, update, remove } from '../../js/firebase-config.js';

let messages = [];

// Render messages table
function renderMessagesTable() {
  const tbody = document.getElementById('messagesTableBody');
  if (!tbody) return;

  if (messages.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--admin-text-muted);">No messages found.</td></tr>`;
    return;
  }

  tbody.innerHTML = messages.map((m, index) => {
    const isNew = m.status === 'NEW' || m.status === 'New';
    const badgeClass = isNew ? 'badge-warning' : 'badge-success';
    return `
      <tr style="background:${isNew ? 'rgba(255,255,255,0.015)' : 'transparent'};">
        <td>${index + 1}</td>
        <td style="font-weight:600;color:#fff;">${m.firstName} ${m.lastName}</td>
        <td><a href="mailto:${m.email}" style="color:var(--admin-primary);">${m.email}</a></td>
        <td style="max-width:20rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.message}</td>
        <td><span class="badge ${badgeClass}">${m.status || 'NEW'}</span></td>
        <td>
          <button class="admin-btn admin-btn-secondary admin-btn-sm view-btn" data-id="${m.id}">Read</button>
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-btn" data-id="${m.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  // Attach button event listeners
  tbody.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => openMessageModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id));
  });
}

// Open modal to view full message details
async function openMessageModal(id) {
  const msg = messages.find(m => m.id === id);
  if (!msg) return;

  const modal = document.getElementById('messageModal');
  modal.classList.add('open');

  document.getElementById('modalName').textContent = `${msg.firstName} ${msg.lastName}`;
  document.getElementById('modalEmail').textContent = msg.email;
  document.getElementById('modalMessageText').textContent = msg.message;
  document.getElementById('modalDate').textContent = msg.createdAt ? new Date(msg.createdAt).toLocaleString() : 'N/A';

  // Mark message as READ if it was NEW
  if (msg.status === 'NEW' || msg.status === 'New') {
    try {
      await update('contacts', id, { status: 'READ' });
      // Update local array & table silently
      msg.status = 'READ';
      renderMessagesTable();
    } catch (err) {
      console.error('Error updating message status:', err);
    }
  }
}

// Handle Delete
async function handleDelete(id) {
  if (confirm('Are you sure you want to delete this message?')) {
    try {
      await remove('contacts', id);
      await loadMessages();
    } catch (err) {
      console.error('Error deleting message:', err);
      alert('Failed to delete message.');
    }
  }
}

// Load Messages
async function loadMessages() {
  messages = await getAll('contacts', { orderByField: 'createdAt', orderDir: 'desc' });
  renderMessagesTable();
}

document.addEventListener('DOMContentLoaded', () => {
  loadMessages();

  document.getElementById('modalCloseBtn').addEventListener('click', () => {
    document.getElementById('messageModal').classList.remove('open');
  });
});
