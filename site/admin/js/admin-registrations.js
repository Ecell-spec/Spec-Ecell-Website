/* ======================================================================
   Admin CMS — Event Registrations Section Logic
   ====================================================================== */

import { getAll, update, remove } from '../../js/firebase-config.js';

let registrations = [];

// Render registrations table
function renderRegistrationsTable() {
  const tbody = document.getElementById('registrationsTableBody');
  if (!tbody) return;

  if (registrations.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--admin-text-muted);">No registrations found.</td></tr>`;
    return;
  }

  tbody.innerHTML = registrations.map((reg, index) => {
    const isApproved = reg.status === 'APPROVED' || reg.status === 'Approved';
    const badgeClass = isApproved ? 'badge-success' : 'badge-warning';
    
    return `
      <tr>
        <td>${index + 1}</td>
        <td style="font-weight:600;color:#fff;">${reg.name}</td>
        <td>${reg.studentId || 'N/A'}</td>
        <td><a href="mailto:${reg.email}" style="color:var(--admin-primary);">${reg.email}</a></td>
        <td style="font-weight:500;">${reg.eventTitle || 'Event'}</td>
        <td><span class="badge ${badgeClass}">${reg.status || 'PENDING'}</span></td>
        <td>
          ${!isApproved ? `<button class="admin-btn admin-btn-primary admin-btn-sm approve-btn" data-id="${reg.id}">Approve</button>` : ''}
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-btn" data-id="${reg.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  // Attach button event listeners
  tbody.querySelectorAll('.approve-btn').forEach(btn => {
    btn.addEventListener('click', () => handleApprove(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id));
  });
}

// Handle Approve Action
async function handleApprove(id) {
  try {
    await update('registrations', id, { status: 'APPROVED' });
    await loadRegistrations();
  } catch (err) {
    console.error('Error approving registration:', err);
    alert('Failed to approve registration.');
  }
}

// Handle Delete Action
async function handleDelete(id) {
  if (confirm('Are you sure you want to delete this registration?')) {
    try {
      await remove('registrations', id);
      await loadRegistrations();
    } catch (err) {
      console.error('Error deleting registration:', err);
      alert('Failed to delete registration.');
    }
  }
}

// Load Registrations
async function loadRegistrations() {
  registrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
  renderRegistrationsTable();
}

document.addEventListener('DOMContentLoaded', () => {
  loadRegistrations();
});
