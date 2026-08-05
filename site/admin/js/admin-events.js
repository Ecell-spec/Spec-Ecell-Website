/* ======================================================================
   Admin CMS — Events Section CRUD Logic
   ====================================================================== */

import { getAll, create, update, remove } from '../../js/firebase-config.js';

let events = [];
let editId = null;

// Render table list
function renderEventsTable() {
  const tbody = document.getElementById('eventsTableBody');
  if (!tbody) return;

  if (events.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--admin-text-muted);">No events found. Click "Add Event" to create one.</td></tr>`;
    return;
  }

  tbody.innerHTML = events.map((event, index) => {
    const isLive = event.status === 'LIVE' || event.status === 'Live';
    const badgeClass = isLive ? 'badge-success' : event.status === 'UPCOMING' || event.status === 'Upcoming' ? 'badge-warning' : 'badge-danger';
    return `
      <tr>
        <td>${index + 1}</td>
        <td style="font-weight:600;color:#fff;">${event.title}</td>
        <td>${event.date ? new Date(event.date).toLocaleDateString() : 'N/A'}</td>
        <td>${event.venue || 'N/A'}</td>
        <td><span class="badge ${badgeClass}">${event.status}</span></td>
        <td>
          <button class="admin-btn admin-btn-secondary admin-btn-sm edit-btn" data-id="${event.id}">Edit</button>
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-btn" data-id="${event.id}">Delete</button>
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
  const modal = document.getElementById('eventModal');
  const title = document.getElementById('modalTitle');
  const form = document.getElementById('eventForm');

  modal.classList.add('open');

  if (id) {
    title.textContent = 'Edit Event';
    const event = events.find(e => e.id === id);
    if (event) {
      form.querySelector('[name="title"]').value = event.title || '';
      form.querySelector('[name="status"]').value = event.status || 'UPCOMING';
      form.querySelector('[name="date"]').value = event.date ? event.date.split('T')[0] : '';
      form.querySelector('[name="time"]').value = event.time || '';
      form.querySelector('[name="venue"]').value = event.venue || '';
      form.querySelector('[name="description"]').value = event.description || '';
      form.querySelector('[name="registrationDeadline"]').value = event.registrationDeadline ? event.registrationDeadline.split('T')[0] : '';
      form.querySelector('[name="bannerImage"]').value = event.bannerImage || '';
    }
  } else {
    title.textContent = 'Add Event';
    form.reset();
  }
}

// Close Modal
function closeModal() {
  document.getElementById('eventModal').classList.remove('open');
  editId = null;
}

// Handle Form Submit
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const data = {
    title: form.querySelector('[name="title"]').value.trim(),
    status: form.querySelector('[name="status"]').value,
    date: form.querySelector('[name="date"]').value,
    time: form.querySelector('[name="time"]').value.trim(),
    venue: form.querySelector('[name="venue"]').value.trim(),
    description: form.querySelector('[name="description"]').value.trim(),
    registrationDeadline: form.querySelector('[name="registrationDeadline"]').value,
    bannerImage: form.querySelector('[name="bannerImage"]').value.trim() || 'images/events/event-1.jpg',
  };

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    if (editId) {
      await update('events', editId, data);
    } else {
      await create('events', data);
    }
    closeModal();
    await loadEvents();
  } catch (err) {
    console.error('Error saving event:', err);
    alert('Failed to save event. Check developer console.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Event';
  }
}

// Handle Delete
async function handleDelete(id) {
  if (confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
    try {
      await remove('events', id);
      await loadEvents();
    } catch (err) {
      console.error('Error deleting event:', err);
      alert('Failed to delete event.');
    }
  }
}

// Load Events
async function loadEvents() {
  events = await getAll('events', { orderByField: 'createdAt', orderDir: 'desc' });
  renderEventsTable();
}

document.addEventListener('DOMContentLoaded', () => {
  loadEvents();

  document.getElementById('addEventBtn').addEventListener('click', () => openModal());
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('eventForm').addEventListener('submit', handleSubmit);
});
