/* ======================================================================
   SPEC E-CELL CMS — Consolidated Admin SPA Controller
   ====================================================================== */

import {
  getAll, create, update, remove,
  getSiteContent, setSiteContent, loginAdmin, logoutAdmin, onAuthChange
} from './firebase-config.js';

// SVG Icon set
const Icons = {
  dashboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>`,
  events: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  blogs: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  team: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  gallery: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  messages: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
  registrations: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  about: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  logout: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
};

const Loader = `<div style="display:flex;align-items:center;justify-content:center;padding:4rem 0;color:#a3a3a3;font-size:0.875rem;"><span class="live-dot" style="background:#fbbf24;margin-right:0.5rem;width:0.5rem;height:0.5rem;border-radius:50%;"></span>Loading data...</div>`;

let currentUser = null;
let currentEditId = null;

// CMS Caches
let cmsEvents = [];
let cmsBlogs = [];
let cmsTeam = [];
let cmsGallery = [];
let cmsMessages = [];
let cmsRegistrations = [];
let cmsHomepage = null;
let cmsAbout = null;

// Auth guard
onAuthChange(user => {
  currentUser = user;
  router();
});

// Render sidebar
function renderSidebar(currentHash) {
  let sidebar = document.getElementById('spaAdminSidebar');
  if (!sidebar) {
    sidebar = document.createElement('div');
    sidebar.id = 'spaAdminSidebar';
    sidebar.className = 'admin-sidebar';
    document.body.prepend(sidebar);
  }
  
  sidebar.style.display = 'flex';
  document.body.classList.add('admin-body');

  const menu = [
    { label: 'Dashboard', hash: '#/', icon: Icons.dashboard },
    { label: 'Manage Events', hash: '#/events', icon: Icons.events },
    { label: 'Manage Blogs', hash: '#/blogs', icon: Icons.blogs },
    { label: 'Manage Team', hash: '#/team', icon: Icons.team },
    { label: 'Manage Gallery', hash: '#/gallery', icon: Icons.gallery },
    { label: 'Messages', hash: '#/messages', icon: Icons.messages },
    { label: 'Registrations', hash: '#/registrations', icon: Icons.registrations },
    { label: 'Edit Home', hash: '#/homepage', icon: Icons.home },
    { label: 'Edit About', hash: '#/about', icon: Icons.about },
    { label: 'Settings', hash: '#/settings', icon: Icons.settings },
  ];

  sidebar.innerHTML = `
    <div class="sidebar-header">
      <img src="images/logo.png" alt="E-CELL Logo" style="width:24px;height:24px;">
      <span class="sidebar-brand-text" style="font-family:'Space Grotesk',sans-serif;font-weight:700;text-transform:uppercase;font-size:0.875rem;letter-spacing:0.05em;color:#fff;">CMS Portal</span>
    </div>
    <ul class="sidebar-links">
      ${menu.map(m => `
        <li>
          <a href="${m.hash}" class="${currentHash === m.hash ? 'active' : ''}">
            ${m.icon}
            <span class="sidebar-link-text">${m.label}</span>
          </a>
        </li>
      `).join('')}
    </ul>
    <div class="sidebar-footer">
      <a href="#" id="spaLogoutBtn" style="display:flex;align-items:center;gap:0.75rem;padding:0.75rem 1rem;color:var(--admin-text-muted);font-size:0.875rem;text-decoration:none;">
        ${Icons.logout}
        <span class="sidebar-link-text">Sign Out</span>
      </a>
    </div>
  `;

  document.getElementById('spaLogoutBtn').addEventListener('click', async (e) => {
    e.preventDefault();
    if (confirm('Sign out of the CMS portal?')) {
      await logoutAdmin();
      window.location.hash = '#/';
    }
  });
}

function hideLayout() {
  const sidebar = document.getElementById('spaAdminSidebar');
  if (sidebar) sidebar.style.display = 'none';
  document.body.classList.remove('admin-body');
}

// ── Views ──────────────────────────────────────────────────────────

function LoginView() {
  setTimeout(() => {
    const form = document.getElementById('cmsLoginForm');
    const error = document.getElementById('cmsLoginError');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const btn = form.querySelector('button[type="submit"]');

      btn.disabled = true;
      btn.textContent = 'Authenticating...';
      if (error) error.textContent = '';

      try {
        await loginAdmin(email, password);
        window.location.hash = '#/';
      } catch (err) {
        console.error(err);
        if (error) error.textContent = 'Invalid administrator credentials.';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In to Portal';
      }
    });
  }, 50);

  return `
    <div class="login-container" style="margin-top:8rem;">
      <h2 class="login-title">SPEC E-CELL CMS</h2>
      <form id="cmsLoginForm">
        <div class="form-group">
          <label>Email Address</label>
          <input type="email" id="email" required placeholder="admin@spececell.com">
        </div>
        <div class="form-group" style="margin-bottom:2rem;">
          <label>Password</label>
          <input type="password" id="password" required placeholder="••••••••">
        </div>
        <button type="submit" class="admin-btn admin-btn-primary" style="width:100%;justify-content:center;padding:0.75rem 1rem;">
          Sign In to Portal
        </button>
      </form>
      <p id="cmsLoginError" style="color:var(--admin-danger);font-size:0.75rem;margin-top:1rem;text-align:center;font-weight:600;"></p>
    </div>
  `;
}

async function DashboardView() {
  setTimeout(async () => {
    try {
      const [events, blogs, team, contacts, registrations] = await Promise.all([
        getAll('events'), getAll('blogs'), getAll('team_members'), getAll('contacts'), getAll('registrations')
      ]);

      const evEl = document.getElementById('cEvents');
      const blEl = document.getElementById('cBlogs');
      const tmEl = document.getElementById('cTeam');
      const rgEl = document.getElementById('cRegs');
      const msEl = document.getElementById('cMsgs');

      if (evEl) evEl.textContent = events.length;
      if (blEl) blEl.textContent = blogs.length;
      if (tmEl) tmEl.textContent = team.length;
      if (rgEl) rgEl.textContent = registrations.length;
      if (msEl) msEl.textContent = contacts.filter(c => c.status === 'NEW').length;

      const tbody = document.getElementById('dashboardRecentRegs');
      if (tbody) {
        if (registrations.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No recent registrations found.</td></tr>`;
          return;
        }
        const sorted = registrations.sort((a,b) => new Date(b.createdAt||0) - new Date(a.createdAt||0)).slice(0,5);
        tbody.innerHTML = sorted.map((r, i) => `
          <tr>
            <td>${i+1}</td>
            <td>${r.name}</td>
            <td>${r.email}</td>
            <td>${r.eventTitle || 'Event'}</td>
            <td><span class="badge ${r.status === 'APPROVED' ? 'badge-success' : 'badge-warning'}">${r.status || 'PENDING'}</span></td>
          </tr>
        `).join('');
      }
    } catch (err) {
      console.error(err);
    }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Dashboard</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">E-Cell Administration Hub</p>
        </div>
        <div><a href="index.html" class="admin-btn admin-btn-secondary" target="_blank">View Live Website ↗</a></div>
      </div>
      <div class="stats-grid">
        <div class="stat-card"><span class="stat-card-label">Events</span><span id="cEvents" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Blog Posts</span><span id="cBlogs" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Team Members</span><span id="cTeam" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Registrations</span><span id="cRegs" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Unread Messages</span><span id="cMsgs" class="stat-card-value">...</span></div>
      </div>
      <div style="margin-top:3rem;">
        <h2 style="font-family:'Space Grotesk',sans-serif;font-size:1.25rem;text-transform:uppercase;margin-bottom:1.5rem;letter-spacing:0.05em;color:#fff;">Recent Signups</h2>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Email</th><th>Registered Event</th><th>Status</th></tr>
            </thead>
            <tbody id="dashboardRecentRegs"><tr><td colspan="5" style="text-align:center;">Loading...</td></tr></tbody>
          </table>
        </div>
      </div>
    </main>
  `;
}

// ── Events CRUD ────────────────────────────────────────────────────

function renderEventsTable() {
  const tbody = document.getElementById('eventsCMSBody');
  if (!tbody) return;
  if (cmsEvents.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No events registered.</td></tr>`;
    return;
  }
  tbody.innerHTML = cmsEvents.map((e, idx) => `
    <tr>
      <td>${idx+1}</td>
      <td style="font-weight:600;">${e.title}</td>
      <td>${e.date ? new Date(e.date).toLocaleDateString() : 'N/A'}</td>
      <td>${e.venue || 'N/A'}</td>
      <td><span class="badge ${e.status === 'LIVE' ? 'badge-success' : 'badge-warning'}">${e.status}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm edit-event" data-id="${e.id}">Edit</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-event" data-id="${e.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.edit-event').forEach(btn => {
    btn.addEventListener('click', () => {
      currentEditId = btn.dataset.id;
      const e = cmsEvents.find(x => x.id === currentEditId);
      const form = document.getElementById('eventForm');
      document.getElementById('modalTitle').textContent = 'Edit Event';
      document.getElementById('eventModal').classList.add('open');
      if (e) {
        form.querySelector('[name="title"]').value = e.title || '';
        form.querySelector('[name="status"]').value = e.status || 'UPCOMING';
        form.querySelector('[name="date"]').value = e.date ? e.date.split('T')[0] : '';
        form.querySelector('[name="time"]').value = e.time || '';
        form.querySelector('[name="venue"]').value = e.venue || '';
        form.querySelector('[name="bannerImage"]').value = e.bannerImage || '';
        form.querySelector('[name="registrationDeadline"]').value = e.registrationDeadline ? e.registrationDeadline.split('T')[0] : '';
        form.querySelector('[name="description"]').value = e.description || '';
      }
    });
  });

  tbody.querySelectorAll('.delete-event').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete this event?')) {
        try {
          await remove('events', btn.dataset.id);
          cmsEvents = await getAll('events', { orderByField: 'createdAt', orderDir: 'desc' });
          renderEventsTable();
        } catch (err) { console.error(err); }
      }
    });
  });
}

async function EventsView() {
  setTimeout(async () => {
    try {
      cmsEvents = await getAll('events', { orderByField: 'createdAt', orderDir: 'desc' });
      renderEventsTable();

      document.getElementById('addEventBtn').addEventListener('click', () => {
        currentEditId = null;
        document.getElementById('modalTitle').textContent = 'Add Event';
        document.getElementById('eventForm').reset();
        document.getElementById('eventModal').classList.add('open');
      });

      document.getElementById('modalCloseBtn').addEventListener('click', () => document.getElementById('eventModal').classList.remove('open'));
      document.getElementById('eventCancelBtn').addEventListener('click', () => document.getElementById('eventModal').classList.remove('open'));

      document.getElementById('eventForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const form = ev.target;
        const data = {
          title: form.querySelector('[name="title"]').value.trim(),
          status: form.querySelector('[name="status"]').value,
          date: form.querySelector('[name="date"]').value,
          time: form.querySelector('[name="time"]').value.trim(),
          venue: form.querySelector('[name="venue"]').value.trim(),
          bannerImage: form.querySelector('[name="bannerImage"]').value.trim() || 'images/events/event-1.jpg',
          registrationDeadline: form.querySelector('[name="registrationDeadline"]').value,
          description: form.querySelector('[name="description"]').value.trim(),
        };

        try {
          if (currentEditId) {
            await update('events', currentEditId, data);
          } else {
            await create('events', data);
          }
          document.getElementById('eventModal').classList.remove('open');
          cmsEvents = await getAll('events', { orderByField: 'createdAt', orderDir: 'desc' });
          renderEventsTable();
        } catch (err) { console.error(err); }
      });
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Manage Events</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Create and edit E-Cell events</p>
        </div>
        <div><button id="addEventBtn" class="admin-btn admin-btn-primary">+ Add Event</button></div>
      </div>
      <div class="admin-table-container">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Title</th><th>Date</th><th>Venue</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="eventsCMSBody"><tr><td colspan="6" style="text-align:center;">Loading...</td></tr></tbody>
        </table>
      </div>
    </main>

    <div id="eventModal" class="admin-modal-overlay">
      <div class="admin-modal">
        <div class="modal-header">
          <h3 id="modalTitle" class="modal-title">Add Event</h3>
          <button id="modalCloseBtn" class="modal-close">✕</button>
        </div>
        <form id="eventForm" class="space-y-4">
          <div class="form-group"><label>Event Title *</label><input type="text" name="title" required></div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group"><label>Status *</label><select name="status"><option value="LIVE">LIVE</option><option value="UPCOMING" selected>UPCOMING</option><option value="COMPLETED">COMPLETED</option></select></div>
            <div class="form-group"><label>Event Date *</label><input type="date" name="date" required></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group"><label>Event Time *</label><input type="text" name="time" required></div>
            <div class="form-group"><label>Venue *</label><input type="text" name="venue" required></div>
          </div>
          <div class="form-group"><label>Registration Deadline *</label><input type="date" name="registrationDeadline" required></div>
          <div class="form-group"><label>Banner Image URL</label><input type="text" name="bannerImage"></div>
          <div class="form-group"><label>Description *</label><textarea name="description" rows="4" required></textarea></div>
          <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:2rem;">
            <button type="button" class="admin-btn admin-btn-secondary" id="eventCancelBtn">Cancel</button>
            <button type="submit" class="admin-btn admin-btn-primary">Save Event</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ── Blogs CRUD ─────────────────────────────────────────────────────

function renderBlogsTable() {
  const tbody = document.getElementById('blogsCMSBody');
  if (!tbody) return;
  if (cmsBlogs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No blogs written.</td></tr>`;
    return;
  }
  tbody.innerHTML = cmsBlogs.map((b, idx) => `
    <tr>
      <td>${idx+1}</td>
      <td style="font-weight:600;">${b.title}</td>
      <td>${b.authorName || 'N/A'}</td>
      <td>${b.category || 'N/A'}</td>
      <td><span class="badge ${b.status === 'PUBLISHED' ? 'badge-success' : 'badge-warning'}">${b.status || 'DRAFT'}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm edit-blog" data-id="${b.id}">Edit</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-blog" data-id="${b.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.edit-blog').forEach(btn => {
    btn.addEventListener('click', () => {
      currentEditId = btn.dataset.id;
      const b = cmsBlogs.find(x => x.id === currentEditId);
      const form = document.getElementById('blogForm');
      document.getElementById('blogModalTitle').textContent = 'Edit Blog Post';
      document.getElementById('blogModal').classList.add('open');
      if (b) {
        form.querySelector('[name="title"]').value = b.title || '';
        form.querySelector('[name="category"]').value = b.category || '';
        form.querySelector('[name="authorName"]').value = b.authorName || '';
        form.querySelector('[name="readTime"]').value = b.readTime || '';
        form.querySelector('[name="status"]').value = b.status || 'DRAFT';
        form.querySelector('[name="coverImage"]').value = b.coverImage || '';
        form.querySelector('[name="excerpt"]').value = b.excerpt || '';
        form.querySelector('[name="content"]').value = b.content || '';
      }
    });
  });

  tbody.querySelectorAll('.delete-blog').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete post?')) {
        try {
          await remove('blogs', btn.dataset.id);
          cmsBlogs = await getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' });
          renderBlogsTable();
        } catch (err) { console.error(err); }
      }
    });
  });
}

async function BlogsView() {
  setTimeout(async () => {
    try {
      cmsBlogs = await getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' });
      renderBlogsTable();

      document.getElementById('addBlogBtn').addEventListener('click', () => {
        currentEditId = null;
        document.getElementById('blogModalTitle').textContent = 'Add Blog Post';
        document.getElementById('blogForm').reset();
        document.getElementById('blogModal').classList.add('open');
      });

      document.getElementById('blogModalCloseBtn').addEventListener('click', () => document.getElementById('blogModal').classList.remove('open'));
      document.getElementById('blogCancelBtn').addEventListener('click', () => document.getElementById('blogModal').classList.remove('open'));

      document.getElementById('blogForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const form = ev.target;
        const data = {
          title: form.querySelector('[name="title"]').value.trim(),
          category: form.querySelector('[name="category"]').value.trim(),
          authorName: form.querySelector('[name="authorName"]').value.trim(),
          readTime: form.querySelector('[name="readTime"]').value.trim() || '5 min read',
          status: form.querySelector('[name="status"]').value,
          coverImage: form.querySelector('[name="coverImage"]').value.trim() || 'images/gallery/gallery-1.jpg',
          excerpt: form.querySelector('[name="excerpt"]').value.trim(),
          content: form.querySelector('[name="content"]').value.trim(),
        };

        try {
          if (currentEditId) {
            await update('blogs', currentEditId, data);
          } else {
            await create('blogs', data);
          }
          document.getElementById('blogModal').classList.remove('open');
          cmsBlogs = await getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' });
          renderBlogsTable();
        } catch (err) { console.error(err); }
      });
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Manage Blogs</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Write articles and news updates</p>
        </div>
        <div><button id="addBlogBtn" class="admin-btn admin-btn-primary">+ Add Post</button></div>
      </div>
      <div class="admin-table-container">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Title</th><th>Author</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="blogsCMSBody"><tr><td colspan="6" style="text-align:center;">Loading...</td></tr></tbody>
        </table>
      </div>
    </main>

    <div id="blogModal" class="admin-modal-overlay">
      <div class="admin-modal" style="max-width:38rem;">
        <div class="modal-header">
          <h3 id="blogModalTitle" class="modal-title">Add Blog Post</h3>
          <button id="blogModalCloseBtn" class="modal-close">✕</button>
        </div>
        <form id="blogForm" class="space-y-4">
          <div class="form-group"><label>Title *</label><input type="text" name="title" required></div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group"><label>Category *</label><input type="text" name="category" required></div>
            <div class="form-group"><label>Author Name *</label><input type="text" name="authorName" required></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group"><label>Read Time</label><input type="text" name="readTime"></div>
            <div class="form-group"><label>Status *</label><select name="status"><option value="DRAFT">DRAFT</option><option value="PUBLISHED" selected>PUBLISHED</option></select></div>
          </div>
          <div class="form-group"><label>Cover Image URL</label><input type="text" name="coverImage"></div>
          <div class="form-group"><label>Excerpt / Hook *</label><input type="text" name="excerpt" required></div>
          <div class="form-group"><label>Content *</label><textarea name="content" rows="6" required></textarea></div>
          <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:2rem;">
            <button type="button" class="admin-btn admin-btn-secondary" id="blogCancelBtn">Cancel</button>
            <button type="submit" class="admin-btn admin-btn-primary">Save Post</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ── Team CRUD ──────────────────────────────────────────────────────

function renderTeamTable() {
  const tbody = document.getElementById('teamCMSBody');
  if (!tbody) return;
  if (cmsTeam.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No team members registered.</td></tr>`;
    return;
  }
  tbody.innerHTML = cmsTeam.map((m, idx) => `
    <tr>
      <td>${idx+1}</td>
      <td style="font-weight:600;">${m.name}</td>
      <td>${m.department || 'Core'}</td>
      <td>${m.position || 'Member'}</td>
      <td><span class="badge ${m.active !== false ? 'badge-success' : 'badge-danger'}">${m.active !== false ? 'Active' : 'Inactive'}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm edit-team" data-id="${m.id}">Edit</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-team" data-id="${m.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.edit-team').forEach(btn => {
    btn.addEventListener('click', () => {
      currentEditId = btn.dataset.id;
      const m = cmsTeam.find(x => x.id === currentEditId);
      const form = document.getElementById('teamForm');
      document.getElementById('teamModalTitle').textContent = 'Edit Member';
      document.getElementById('teamModal').classList.add('open');
      if (m) {
        form.querySelector('[name="name"]').value = m.name || '';
        form.querySelector('[name="department"]').value = m.department || '';
        form.querySelector('[name="position"]').value = m.position || '';
        form.querySelector('[name="photoUrl"]').value = m.photoUrl || '';
        form.querySelector('[name="active"]').value = m.active !== false ? 'true' : 'false';
      }
    });
  });

  tbody.querySelectorAll('.delete-team').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete member?')) {
        try {
          await remove('team_members', btn.dataset.id);
          cmsTeam = await getAll('team_members');
          renderTeamTable();
        } catch (err) { console.error(err); }
      }
    });
  });
}

async function TeamView() {
  setTimeout(async () => {
    try {
      cmsTeam = await getAll('team_members');
      renderTeamTable();

      document.getElementById('addTeamBtn').addEventListener('click', () => {
        currentEditId = null;
        document.getElementById('teamModalTitle').textContent = 'Add Member';
        document.getElementById('teamForm').reset();
        document.getElementById('teamModal').classList.add('open');
      });

      document.getElementById('teamModalCloseBtn').addEventListener('click', () => document.getElementById('teamModal').classList.remove('open'));
      document.getElementById('teamCancelBtn').addEventListener('click', () => document.getElementById('teamModal').classList.remove('open'));

      document.getElementById('teamForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const form = ev.target;
        const data = {
          name: form.querySelector('[name="name"]').value.trim(),
          department: form.querySelector('[name="department"]').value.trim(),
          position: form.querySelector('[name="position"]').value.trim(),
          photoUrl: form.querySelector('[name="photoUrl"]').value.trim() || 'images/team/member-1.jpg',
          active: form.querySelector('[name="active"]').value === 'true'
        };

        try {
          if (currentEditId) {
            await update('team_members', currentEditId, data);
          } else {
            await create('team_members', data);
          }
          document.getElementById('teamModal').classList.remove('open');
          cmsTeam = await getAll('team_members');
          renderTeamTable();
        } catch (err) { console.error(err); }
      });
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Manage Team</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Organize departments and list members</p>
        </div>
        <div><button id="addTeamBtn" class="admin-btn admin-btn-primary">+ Add Member</button></div>
      </div>
      <div class="admin-table-container">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Name</th><th>Department</th><th>Position</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="teamCMSBody"><tr><td colspan="6" style="text-align:center;">Loading...</td></tr></tbody>
        </table>
      </div>
    </main>

    <div id="teamModal" class="admin-modal-overlay">
      <div class="admin-modal">
        <div class="modal-header">
          <h3 id="teamModalTitle" class="modal-title">Add Member</h3>
          <button id="teamModalCloseBtn" class="modal-close">✕</button>
        </div>
        <form id="teamForm" class="space-y-4">
          <div class="form-group"><label>Full Name *</label><input type="text" name="name" required></div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group"><label>Department *</label><input type="text" name="department" required></div>
            <div class="form-group"><label>Position / Role *</label><input type="text" name="position" required></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group"><label>Photo URL</label><input type="text" name="photoUrl"></div>
            <div class="form-group"><label>Status *</label><select name="active"><option value="true" selected>Active</option><option value="false">Inactive</option></select></div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:2rem;">
            <button type="button" class="admin-btn admin-btn-secondary" id="teamCancelBtn">Cancel</button>
            <button type="submit" class="admin-btn admin-btn-primary">Save Member</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ── Gallery CRUD ───────────────────────────────────────────────────

function renderGalleryGrid() {
  const container = document.getElementById('galleryCMSGrid');
  if (!container) return;
  if (cmsGallery.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);text-align:center;grid-column:span 4;padding:4rem 0;">No gallery items.</p>`;
    return;
  }
  container.innerHTML = cmsGallery.map(g => `
    <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;overflow:hidden;display:flex;flex-direction:column;">
      <div style="aspect-ratio:4/3;overflow:hidden;background:#000;"><img src="${g.imageUrl || g}" style="width:100%;height:100%;object-fit:cover;"></div>
      <div style="padding:1rem;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:0.75rem;color:var(--admin-text-muted);">Order: ${g.order ?? '0'}</span>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-photo" data-id="${g.id}">Delete</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.delete-photo').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete photo?')) {
        try {
          await remove('gallery', btn.dataset.id);
          cmsGallery = await getAll('gallery', { orderByField: 'order' });
          renderGalleryGrid();
        } catch (err) { console.error(err); }
      }
    });
  });
}

async function GalleryView() {
  setTimeout(async () => {
    try {
      cmsGallery = await getAll('gallery', { orderByField: 'order' });
      renderGalleryGrid();

      document.getElementById('addPhotoBtn').addEventListener('click', () => {
        document.getElementById('galleryModal').classList.add('open');
        document.getElementById('galleryForm').reset();
      });

      document.getElementById('galleryModalCloseBtn').addEventListener('click', () => document.getElementById('galleryModal').classList.remove('open'));
      document.getElementById('galleryCancelBtn').addEventListener('click', () => document.getElementById('galleryModal').classList.remove('open'));

      document.getElementById('galleryForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const form = ev.target;
        const data = {
          imageUrl: form.querySelector('[name="imageUrl"]').value.trim(),
          order: parseInt(form.querySelector('[name="order"]').value) || 0,
        };

        try {
          await create('gallery', data);
          document.getElementById('galleryModal').classList.remove('open');
          cmsGallery = await getAll('gallery', { orderByField: 'order' });
          renderGalleryGrid();
        } catch (err) { console.error(err); }
      });
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Manage Gallery</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Manage event highlight photos</p>
        </div>
        <div><button id="addPhotoBtn" class="admin-btn admin-btn-primary">+ Add Photo</button></div>
      </div>
      <div class="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" style="gap:1.5rem;" id="galleryCMSGrid">
        ${Loader}
      </div>
    </main>

    <div id="galleryModal" class="admin-modal-overlay">
      <div class="admin-modal">
        <div class="modal-header">
          <h3 class="modal-title">Add Photo</h3>
          <button id="galleryModalCloseBtn" class="modal-close">✕</button>
        </div>
        <form id="galleryForm" class="space-y-4">
          <div class="form-group"><label>Image URL *</label><input type="text" name="imageUrl" required></div>
          <div class="form-group"><label>Sequence Order</label><input type="number" name="order" value="0"></div>
          <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:2rem;">
            <button type="button" class="admin-btn admin-btn-secondary" id="galleryCancelBtn">Cancel</button>
            <button type="submit" class="admin-btn admin-btn-primary">Add Photo</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ── Messages Inbox ─────────────────────────────────────────────────

function renderMessagesTable() {
  const tbody = document.getElementById('messagesCMSBody');
  if (!tbody) return;
  if (cmsMessages.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No messages received.</td></tr>`;
    return;
  }
  tbody.innerHTML = cmsMessages.map((m, idx) => `
    <tr>
      <td>${idx+1}</td>
      <td style="font-weight:600;">${m.firstName} ${m.lastName}</td>
      <td>${m.email}</td>
      <td style="max-width:15rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.message}</td>
      <td><span class="badge ${m.status === 'NEW' ? 'badge-warning' : 'badge-success'}">${m.status || 'NEW'}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm read-msg" data-id="${m.id}">Read</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-msg" data-id="${m.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.read-msg').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const m = cmsMessages.find(x => x.id === id);
      if (!m) return;

      document.getElementById('mName').textContent = `${m.firstName} ${m.lastName}`;
      document.getElementById('mEmail').textContent = m.email;
      document.getElementById('mText').textContent = m.message;
      document.getElementById('messageModal').classList.add('open');

      if (m.status === 'NEW') {
        try {
          await update('contacts', id, { status: 'READ' });
          m.status = 'READ';
          renderMessagesTable();
        } catch (err) { console.error(err); }
      }
    });
  });

  tbody.querySelectorAll('.delete-msg').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete message?')) {
        try {
          await remove('contacts', btn.dataset.id);
          cmsMessages = await getAll('contacts', { orderByField: 'createdAt', orderDir: 'desc' });
          renderMessagesTable();
        } catch (err) { console.error(err); }
      }
    });
  });
}

async function MessagesView() {
  setTimeout(async () => {
    try {
      cmsMessages = await getAll('contacts', { orderByField: 'createdAt', orderDir: 'desc' });
      renderMessagesTable();
      document.getElementById('messageModalCloseBtn').addEventListener('click', () => document.getElementById('messageModal').classList.remove('open'));
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Messages</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">View contact submissions</p>
        </div>
      </div>
      <div class="admin-table-container">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Snippet</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="messagesCMSBody"><tr><td colspan="6" style="text-align:center;">Loading...</td></tr></tbody>
        </table>
      </div>
    </main>

    <div id="messageModal" class="admin-modal-overlay">
      <div class="admin-modal">
        <div class="modal-header">
          <h3 class="modal-title">Read Message</h3>
          <button id="messageModalCloseBtn" class="modal-close">✕</button>
        </div>
        <div class="space-y-6">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;">
            <div><label style="font-size:0.75rem;color:var(--admin-text-muted);">Name</label><strong id="mName" style="display:block;color:#fff;"></strong></div>
            <div><label style="font-size:0.75rem;color:var(--admin-text-muted);">Email</label><strong id="mEmail" style="display:block;color:#fff;"></strong></div>
          </div>
          <div><label style="font-size:0.75rem;color:var(--admin-text-muted);">Message</label><div id="mText" style="padding:1rem;background:rgba(255,255,255,0.02);border:1px solid var(--admin-border);border-radius:0.5rem;white-space:pre-wrap;color:#fff;"></div></div>
          <div style="display:flex;justify-content:flex-end;"><button class="admin-btn admin-btn-secondary" onclick="document.getElementById('messageModal').classList.remove('open')">Close</button></div>
        </div>
      </div>
    </div>
  `;
}

// ── Registrations ──────────────────────────────────────────────────

function renderRegistrationsTable() {
  const tbody = document.getElementById('registrationsCMSBody');
  if (!tbody) return;
  if (cmsRegistrations.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No signups yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = cmsRegistrations.map((r, idx) => {
    const isApp = r.status === 'APPROVED';
    return `
      <tr>
        <td>${idx+1}</td>
        <td style="font-weight:600;">${r.name}</td>
        <td>${r.studentId || 'N/A'}</td>
        <td>${r.email}</td>
        <td>${r.eventTitle || 'Event'}</td>
        <td><span class="badge ${isApp ? 'badge-success' : 'badge-warning'}">${r.status || 'PENDING'}</span></td>
        <td>
          ${!isApp ? `<button class="admin-btn admin-btn-primary admin-btn-sm approve-reg" data-id="${r.id}">Approve</button>` : ''}
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-reg" data-id="${r.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.approve-reg').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await update('registrations', btn.dataset.id, { status: 'APPROVED' });
        cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
        renderRegistrationsTable();
      } catch (err) { console.error(err); }
    });
  });

  tbody.querySelectorAll('.delete-reg').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete registration?')) {
        try {
          await remove('registrations', btn.dataset.id);
          cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
          renderRegistrationsTable();
        } catch (err) { console.error(err); }
      }
    });
  });
}

async function RegistrationsView() {
  setTimeout(async () => {
    try {
      cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
      renderRegistrationsTable();
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Registrations</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Approve and monitor event signups</p>
        </div>
      </div>
      <div class="admin-table-container">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Name</th><th>Roll No</th><th>Email</th><th>Event</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody id="registrationsCMSBody"><tr><td colspan="7" style="text-align:center;">Loading...</td></tr></tbody>
        </table>
      </div>
    </main>
  `;
}

// ── Homepage Content Editor ────────────────────────────────────────

function renderLeadsInputs() {
  const container = document.getElementById('leadsContainer');
  if (!container) return;
  container.innerHTML = cmsHomepage.leadership.map((l, idx) => `
    <div style="background:rgba(255,255,255,0.01);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;position:relative;">
      <button type="button" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;" class="del-lead" data-idx="${idx}">✕</button>
      <div class="grid grid-cols-2 gap-4">
        <div class="form-group"><label>Name</label><input type="text" class="lead-name" value="${l.name}"></div>
        <div class="form-group"><label>Role</label><input type="text" class="lead-role" value="${l.role}"></div>
      </div>
      <div class="form-group"><label>Photo URL</label><input type="text" class="lead-photo" value="${l.photoUrl}"></div>
    </div>
  `).join('');

  container.querySelectorAll('.del-lead').forEach(btn => {
    btn.addEventListener('click', () => {
      cmsHomepage.leadership.splice(parseInt(btn.dataset.idx), 1);
      renderLeadsInputs();
    });
  });
}

function renderFacInputs() {
  const container = document.getElementById('facContainer');
  if (!container) return;
  container.innerHTML = cmsHomepage.faculty.map((f, idx) => `
    <div style="background:rgba(255,255,255,0.01);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;position:relative;">
      <button type="button" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;" class="del-fac" data-idx="${idx}">✕</button>
      <div class="grid grid-cols-2 gap-4">
        <div class="form-group"><label>Name</label><input type="text" class="fac-name" value="${f.name}"></div>
        <div class="form-group"><label>Role / Position</label><input type="text" class="fac-role" value="${f.role||f.title||''}"></div>
      </div>
      <div class="form-group"><label>Photo URL</label><input type="text" class="fac-photo" value="${f.photoUrl}"></div>
    </div>
  `).join('');

  container.querySelectorAll('.del-fac').forEach(btn => {
    btn.addEventListener('click', () => {
      cmsHomepage.faculty.splice(parseInt(btn.dataset.idx), 1);
      renderFacInputs();
    });
  });
}

async function HomepageView() {
  setTimeout(async () => {
    try {
      cmsHomepage = await getSiteContent('homepage') || { hero: {}, leadership: [], faculty: [] };
      
      document.getElementById('hTitle').value = cmsHomepage.hero?.title || '';
      document.getElementById('hSubtitle').value = cmsHomepage.hero?.subtitle || '';

      renderLeadsInputs();
      renderFacInputs();

      document.getElementById('addLeadBtn').addEventListener('click', () => {
        cmsHomepage.leadership.push({ name:'', role:'', photoUrl:'' });
        renderLeadsInputs();
      });

      document.getElementById('addFacBtn').addEventListener('click', () => {
        cmsHomepage.faculty.push({ name:'', role:'', photoUrl:'' });
        renderFacInputs();
      });

      document.getElementById('cmsHomepageForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        cmsHomepage.hero = {
          title: document.getElementById('hTitle').value.trim(),
          subtitle: document.getElementById('hSubtitle').value.trim()
        };

        const leadDivs = document.querySelectorAll('#leadsContainer > div');
        cmsHomepage.leadership = Array.from(leadDivs).map(div => ({
          name: div.querySelector('.lead-name').value.trim(),
          role: div.querySelector('.lead-role').value.trim(),
          photoUrl: div.querySelector('.lead-photo').value.trim()
        }));

        const facDivs = document.querySelectorAll('#facContainer > div');
        cmsHomepage.faculty = Array.from(facDivs).map(div => ({
          name: div.querySelector('.fac-name').value.trim(),
          role: div.querySelector('.fac-role').value.trim(),
          photoUrl: div.querySelector('.fac-photo').value.trim()
        }));

        try {
          await setSiteContent('homepage', cmsHomepage);
          alert('Homepage layout saved!');
        } catch (err) { console.error(err); }
      });
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Edit Homepage</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Edit hero slogan and advisors list</p>
        </div>
      </div>
      <form id="cmsHomepageForm" style="max-width:48rem;padding-bottom:4rem;" class="space-y-6">
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <h3 class="font-display font-bold text-white mb-4" style="color:var(--admin-primary);">Hero Slogan</h3>
          <div class="form-group"><label>Hero Title *</label><input type="text" id="hTitle" required></div>
          <div class="form-group"><label>Hero Subtitle *</label><textarea id="hSubtitle" rows="2" required></textarea></div>
        </div>
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 style="margin:0;color:var(--admin-primary);">Leadership Support</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addLeadBtn">+ Add</button>
          </div>
          <div id="leadsContainer"></div>
        </div>
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 style="margin:0;color:var(--admin-primary);">Faculty Advisors</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addFacBtn">+ Add</button>
          </div>
          <div id="facContainer"></div>
        </div>
        <div style="display:flex;justify-content:flex-end;"><button type="submit" class="admin-btn admin-btn-primary">Save Homepage Details</button></div>
      </form>
    </main>
  `;
}

// ── About Content Editor ───────────────────────────────────────────

function renderStatsInputs() {
  const container = document.getElementById('statsContainer');
  if (!container) return;
  container.innerHTML = cmsAbout.statistics.map((s, idx) => `
    <div style="background:rgba(255,255,255,0.01);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;display:grid;grid-template-columns:1fr 1fr;gap:1rem;position:relative;">
      <button type="button" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;" class="del-stat" data-idx="${idx}">✕</button>
      <div class="form-group"><label>Value</label><input type="text" class="stat-val" value="${s.value}"></div>
      <div class="form-group"><label>Label</label><input type="text" class="stat-lbl" value="${s.label}"></div>
    </div>
  `).join('');

  container.querySelectorAll('.del-stat').forEach(btn => {
    btn.addEventListener('click', () => {
      cmsAbout.statistics.splice(parseInt(btn.dataset.idx), 1);
      renderStatsInputs();
    });
  });
}

function renderMilestonesInputs() {
  const container = document.getElementById('milestonesContainer');
  if (!container) return;
  container.innerHTML = cmsAbout.milestones.map((m, idx) => `
    <div style="background:rgba(255,255,255,0.01);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;position:relative;">
      <button type="button" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;" class="del-milestone" data-idx="${idx}">✕</button>
      <div class="grid grid-cols-3 gap-4">
        <div class="form-group"><label>Year</label><input type="text" class="milestone-year" value="${m.year}"></div>
        <div class="form-group" style="grid-column:span 2;"><label>Title</label><input type="text" class="milestone-title" value="${m.title}"></div>
      </div>
      <div class="form-group" style="margin-top:1rem;"><label>Description</label><textarea class="milestone-desc" rows="2">${m.description||m.desc||''}</textarea></div>
    </div>
  `).join('');

  container.querySelectorAll('.del-milestone').forEach(btn => {
    btn.addEventListener('click', () => {
      cmsAbout.milestones.splice(parseInt(btn.dataset.idx), 1);
      renderMilestonesInputs();
    });
  });
}

async function AboutView() {
  setTimeout(async () => {
    try {
      cmsAbout = await getSiteContent('about') || { statistics: [], milestones: [] };
      renderStatsInputs();
      renderMilestonesInputs();

      document.getElementById('addStatBtn').addEventListener('click', () => {
        cmsAbout.statistics.push({ value: '', label: '' });
        renderStatsInputs();
      });

      document.getElementById('addMilestoneBtn').addEventListener('click', () => {
        cmsAbout.milestones.push({ year: '', title: '', description: '' });
        renderMilestonesInputs();
      });

      document.getElementById('cmsAboutForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();

        const statDivs = document.querySelectorAll('#statsContainer > div');
        cmsAbout.statistics = Array.from(statDivs).map(div => ({
          value: div.querySelector('.stat-val').value.trim(),
          label: div.querySelector('.stat-lbl').value.trim()
        }));

        const milDivs = document.querySelectorAll('#milestonesContainer > div');
        cmsAbout.milestones = Array.from(milDivs).map(div => ({
          year: div.querySelector('.milestone-year').value.trim(),
          title: div.querySelector('.milestone-title').value.trim(),
          description: div.querySelector('.milestone-desc').value.trim()
        }));

        try {
          await setSiteContent('about', cmsAbout);
          alert('About page configurations saved!');
        } catch (err) { console.error(err); }
      });
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Edit About Page</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Edit statistics and timeline milestones</p>
        </div>
      </div>
      <form id="cmsAboutForm" style="max-width:48rem;padding-bottom:4rem;" class="space-y-6">
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 style="margin:0;color:var(--admin-primary);">Incubation Metrics</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addStatBtn">+ Add</button>
          </div>
          <div id="statsContainer"></div>
        </div>
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 style="margin:0;color:var(--admin-primary);">Milestone Journey</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addMilestoneBtn">+ Add</button>
          </div>
          <div id="milestonesContainer"></div>
        </div>
        <div style="display:flex;justify-content:flex-end;"><button type="submit" class="admin-btn admin-btn-primary">Save About Content</button></div>
      </form>
    </main>
  `;
}

// ── Global Settings Editor ─────────────────────────────────────────

async function SettingsView() {
  setTimeout(async () => {
    try {
      const cmsSettings = await getSiteContent('settings') || { logoUrl: '', socialInsta:'', socialLinkedin:'', collegeWeb:'' };
      document.getElementById('setLogo').value = cmsSettings.logoUrl || '';
      document.getElementById('setInsta').value = cmsSettings.socialInsta || '';
      document.getElementById('setLinkedin').value = cmsSettings.socialLinkedin || '';
      document.getElementById('setCollege').value = cmsSettings.collegeWeb || '';

      document.getElementById('cmsSettingsForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const data = {
          logoUrl: document.getElementById('setLogo').value.trim(),
          socialInsta: document.getElementById('setInsta').value.trim(),
          socialLinkedin: document.getElementById('setLinkedin').value.trim(),
          collegeWeb: document.getElementById('setCollege').value.trim()
        };

        try {
          await setSiteContent('settings', data);
          alert('Settings updated!');
        } catch (err) { console.error(err); }
      });
    } catch (err) { console.error(err); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Settings</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Configure global logos and social channels</p>
        </div>
      </div>
      <form id="cmsSettingsForm" style="max-width:36rem;" class="space-y-6">
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <h3 class="font-display font-bold text-white mb-4" style="color:var(--admin-primary);">Branding</h3>
          <div class="form-group"><label>Logo URL</label><input type="text" id="setLogo"></div>
        </div>
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <h3 class="font-display font-bold text-white mb-4" style="color:var(--admin-primary);">Social Links</h3>
          <div class="form-group"><label>Instagram Link</label><input type="url" id="setInsta"></div>
          <div class="form-group"><label>LinkedIn Link</label><input type="url" id="setLinkedin"></div>
          <div class="form-group"><label>College Web Link</label><input type="url" id="setCollege"></div>
        </div>
        <div style="display:flex;justify-content:flex-end;"><button type="submit" class="admin-btn admin-btn-primary">Save Settings</button></div>
      </form>
    </main>
  `;
}

// ── Hash SPA Router ────────────────────────────────────────────────

async function router() {
  const hash = window.location.hash || '#/';
  const root = document.getElementById('admin-root');
  if (!root) return;

  if (!currentUser) {
    hideLayout();
    root.innerHTML = LoginView();
    return;
  }

  // Active admin session, render sidebar frame and matching views
  renderSidebar(hash);

  if (hash === '#/' || hash === '') {
    root.innerHTML = await DashboardView();
  } else if (hash === '#/events') {
    root.innerHTML = await EventsView();
  } else if (hash === '#/blogs') {
    root.innerHTML = await BlogsView();
  } else if (hash === '#/team') {
    root.innerHTML = await TeamView();
  } else if (hash === '#/gallery') {
    root.innerHTML = await GalleryView();
  } else if (hash === '#/messages') {
    root.innerHTML = await MessagesView();
  } else if (hash === '#/registrations') {
    root.innerHTML = await RegistrationsView();
  } else if (hash === '#/homepage') {
    root.innerHTML = await HomepageView();
  } else if (hash === '#/about') {
    root.innerHTML = await AboutView();
  } else if (hash === '#/settings') {
    root.innerHTML = await SettingsView();
  } else {
    root.innerHTML = `<div style="padding:8rem;color:#737373;">Panel view not found.</div>`;
  }
}

// Bind events
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);
