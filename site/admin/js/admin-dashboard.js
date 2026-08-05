/* ======================================================================
   Admin CMS Dashboard JS Logic — Metrics and Recent Registrations
   ====================================================================== */

import { getAll } from '../../js/firebase-config.js';

async function loadDashboardStats() {
  try {
    const [events, blogs, team, contacts, registrations] = await Promise.all([
      getAll('events'),
      getAll('blogs'),
      getAll('team_members'),
      getAll('contacts'),
      getAll('registrations'),
    ]);

    // Update statistics numbers
    document.getElementById('eventsCount').textContent = events.length;
    document.getElementById('blogsCount').textContent = blogs.length;
    document.getElementById('teamCount').textContent = team.length;
    document.getElementById('messagesCount').textContent = contacts.filter(c => c.status === 'NEW').length;
    document.getElementById('registrationsCount').textContent = registrations.length;

    // Render recent registrations
    const tableBody = document.getElementById('recentRegistrationsBody');
    if (tableBody) {
      if (registrations.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--admin-text-muted);">No registrations yet.</td></tr>`;
        return;
      }

      // Sort recent registrations
      const sorted = registrations
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 5);

      tableBody.innerHTML = sorted.map((reg, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${reg.name}</td>
          <td>${reg.email}</td>
          <td>${reg.eventTitle || 'Event'}</td>
          <td><span class="badge ${reg.status === 'APPROVED' ? 'badge-success' : 'badge-warning'}">${reg.status || 'PENDING'}</span></td>
        </tr>
      `).join('');
    }

  } catch (err) {
    console.error('Failed to load dashboard statistics:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboardStats();
});
