/* ======================================================================
   Admin CMS — Team Section CRUD Logic
   ====================================================================== */

import { getAll, create, update, remove } from '../../js/firebase-config.js';

let members = [];
let editId = null;

// Render table list
function renderTeamTable() {
  const tbody = document.getElementById('teamTableBody');
  if (!tbody) return;

  if (members.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--admin-text-muted);">No team members found. Click "Add Member" to register one.</td></tr>`;
    return;
  }

  tbody.innerHTML = members.map((m, index) => {
    const isAct = m.active !== false;
    const badgeClass = isAct ? 'badge-success' : 'badge-danger';
    return `
      <tr>
        <td>${index + 1}</td>
        <td style="font-weight:600;color:#fff;">${m.name}</td>
        <td>${m.department || 'Core'}</td>
        <td>${m.position || 'Member'}</td>
        <td><span class="badge ${badgeClass}">${isAct ? 'Active' : 'Inactive'}</span></td>
        <td>
          <button class="admin-btn admin-btn-secondary admin-btn-sm edit-btn" data-id="${m.id}">Edit</button>
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-btn" data-id="${m.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  // Attach button event listeners
  tbody.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id));
  });
}

// Open modal for Create/Edit
function openModal(id = null) {
  editId = id;
  const modal = document.getElementById('teamModal');
  const title = document.getElementById('modalTitle');
  const form = document.getElementById('teamForm');

  modal.classList.add('open');

  if (id) {
    title.textContent = 'Edit Team Member';
    const m = members.find(x => x.id === id);
    if (m) {
      form.querySelector('[name="name"]').value = m.name || '';
      form.querySelector('[name="department"]').value = m.department || 'Core';
      form.querySelector('[name="position"]').value = m.position || '';
      form.querySelector('[name="photoUrl"]').value = m.photoUrl || '';
      form.querySelector('[name="active"]').value = m.active !== false ? 'true' : 'false';
    }
  } else {
    title.textContent = 'Add Team Member';
    form.reset();
  }
}

// Close Modal
function closeModal() {
  document.getElementById('teamModal').classList.remove('open');
  editId = null;
}

// Handle Form Submit
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const data = {
    name: form.querySelector('[name="name"]').value.trim(),
    department: form.querySelector('[name="department"]').value.trim() || 'Core',
    position: form.querySelector('[name="position"]').value.trim(),
    photoUrl: form.querySelector('[name="photoUrl"]').value.trim() || 'images/team/support-1.jpg',
    active: form.querySelector('[name="active"]').value === 'true',
  };

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    if (editId) {
      await update('team_members', editId, data);
    } else {
      await create('team_members', data);
    }
    closeModal();
    await loadTeam();
  } catch (err) {
    console.error('Error saving member:', err);
    alert('Failed to save team member.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Member';
  }
}

// Handle Delete
async function handleDelete(id) {
  if (confirm('Are you sure you want to delete this team member? This action cannot be undone.')) {
    try {
      await remove('team_members', id);
      await loadTeam();
    } catch (err) {
      console.error('Error deleting member:', err);
      alert('Failed to delete team member.');
    }
  }
}

// Load Team
async function loadTeam() {
  members = await getAll('team_members');
  renderTeamTable();
}

document.addEventListener('DOMContentLoaded', () => {
  loadTeam();

  document.getElementById('addTeamBtn').addEventListener('click', () => openModal());
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('teamForm').addEventListener('submit', handleSubmit);
});
