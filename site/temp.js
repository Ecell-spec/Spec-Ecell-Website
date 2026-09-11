
/* ======================================================================
   SPEC E-CELL CMS — Consolidated Admin SPA Controller
   ====================================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { getFirestore, collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, limit, where } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';

const firebaseConfig = {
  apiKey: "AIzaSyBkNoK64CxXaLFLaNJKUQMt8vc78Px98Lo",
  authDomain: "e-cell-website-94d58.firebaseapp.com",
  projectId: "e-cell-website-94d58",
  storageBucket: "e-cell-website-94d58.firebasestorage.app",
  messagingSenderId: "1042118621318",
  appId: "1:1042118621318:web:596a9edd41e9bd18a4b907",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function getAll(collectionName, options = {}) {
  try {
    const constraints = [];
    if (options.orderByField) constraints.push(orderBy(options.orderByField, options.orderDir || 'asc'));
    if (options.limitCount) constraints.push(limit(options.limitCount));

    const q = constraints.length > 0
      ? query(collection(db, collectionName), ...constraints)
      : collection(db, collectionName);

    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.error(`Error fetching ${collectionName}:`, err);
    return [];
  }
}

async function getById(collectionName, docId) {
  try {
    const snap = await getDoc(doc(db, collectionName, docId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    console.error(`Error fetching ${collectionName}/${docId}:`, err);
    return null;
  }
}

async function getSiteContent(docId) {
  return getById('site_content', docId);
}

async function create(collectionName, data) {
  try {
    const ref = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return { id: ref.id, ...data };
  } catch (err) {
    console.error(`Error creating in ${collectionName}:`, err);
    throw err;
  }
}

async function update(collectionName, docId, data) {
  try {
    await updateDoc(doc(db, collectionName, docId), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
    return { id: docId, ...data };
  } catch (err) {
    console.error(`Error updating ${collectionName}/${docId}:`, err);
    throw err;
  }
}

async function remove(collectionName, docId) {
  try {
    await deleteDoc(doc(db, collectionName, docId));
    return true;
  } catch (err) {
    console.error(`Error deleting ${collectionName}/${docId}:`, err);
    throw err;
  }
}

async function setSiteContent(docId, data) {
  try {
    const { setDoc } = await import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js');
    await setDoc(doc(db, 'site_content', docId), {
      ...data,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    return data;
  } catch (err) {
    console.error(`Error setting site_content/${docId}:`, err);
    throw err;
  }
}

async function loginAdmin(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

async function logoutAdmin() {
  return signOut(auth);
}

function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

function isLoggedIn() {
  return auth.currentUser !== null;
}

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

function extractDriveId(url) {
  if (!url) return null;
  const str = String(url).trim();
  if (!str) return null;
  let m = str.match(/\/d\/([a-zA-Z0-9_-]{25,})/);
  if (m && m[1]) return m[1];
  m = str.match(/[?&]id=([a-zA-Z0-9_-]{25,})/);
  if (m && m[1]) return m[1];
  m = str.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || str.match(/\/d\/([a-zA-Z0-9_-]+)/) || str.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m && m[1]) return m[1];
  if (/^[a-zA-Z0-9_-]{25,}$/.test(str)) return str;
  return null;
}

function formatImageUrl(url) {
  if (!url) return '';
  const str = String(url).trim();
  const driveId = extractDriveId(str);
  if (driveId) {
    return 'https://lh3.googleusercontent.com/d/' + driveId;
  }
  return str;
}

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
    <div class="sidebar-header" style="justify-content:space-between;">
      <div style="display:flex;align-items:center;gap:0.75rem;">
        <img src="images/logo.png" alt="E-CELL Logo" style="width:24px;height:24px;">
        <span class="sidebar-brand-text" style="font-family:'Space Grotesk',sans-serif;font-weight:700;text-transform:uppercase;font-size:0.875rem;letter-spacing:0.05em;color:#fff;">CMS Portal</span>
      </div>
      <button id="sidebarToggleBtn" style="background:none;border:none;color:#a3a3a3;cursor:pointer;padding:0.25rem;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
      </button>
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

  document.getElementById('sidebarToggleBtn').addEventListener('click', () => {
    document.body.classList.toggle('sidebar-collapsed');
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
    const toggle = document.getElementById('togglePassword');
    
    if (toggle) {
      toggle.addEventListener('click', () => {
        const pwd = document.getElementById('password');
        if (pwd.type === 'password') {
          pwd.type = 'text';
          toggle.textContent = 'Hide';
        } else {
          pwd.type = 'password';
          toggle.textContent = 'Show';
        }
      });
    }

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
          <div style="position:relative;">
            <input type="password" id="password" required placeholder="••••••••" style="padding-right:4rem;">
            <button type="button" id="togglePassword" style="position:absolute;right:1rem;top:50%;transform:translateY(-50%);background:none;border:none;color:#a3a3a3;font-size:0.75rem;font-weight:600;cursor:pointer;text-transform:uppercase;padding:0;">Show</button>
          </div>
        </div>
        <button type="submit" class="admin-btn admin-btn-primary" style="width:100%;justify-content:center;padding:0.75rem 1rem;">
          Sign In to Portal
        </button>
        <p id="cmsLoginError" style="color:var(--admin-danger);font-size:0.875rem;margin-top:1rem;text-align:center;font-weight:500;"></p>
      </form>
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
        form.querySelector('[name="whatsappLink"]').value = e.whatsappLink || '';

        // Restore payment settings
        const isPaidVal = e.isPaid || (e.ticketPrice && parseFloat(e.ticketPrice) > 0) ? 'PAID' : 'FREE';
        const ips = form.querySelector('[name="isPaid"]');
        if (ips) ips.value = isPaidVal;
        const tp = form.querySelector('[name="ticketPrice"]');
        if (tp) tp.value = e.ticketPrice || '';
        const ui = form.querySelector('[name="upiId"]');
        if (ui) ui.value = e.upiId || '';
        const un = form.querySelector('[name="upiName"]');
        if (un) un.value = e.upiName || 'SPEC E-CELL';
        const pfg = document.getElementById('paymentFieldsGroup');
        if (pfg) pfg.style.display = isPaidVal === 'PAID' ? 'block' : 'none';

        // Restore team settings
        const tt = form.querySelector('[name="teamType"]');
        if (tt) tt.value = e.teamType || 'individual';
        const tsf = document.getElementById('teamSizeFields');
        if (tsf) tsf.style.display = (e.teamType === 'team' || e.teamType === 'both') ? 'block' : 'none';
        const mn = form.querySelector('[name="minTeamSize"]');
        const mx = form.querySelector('[name="maxTeamSize"]');
        if (mn) mn.value = e.minTeamSize || 2;
        if (mx) mx.value = e.maxTeamSize || 5;
      }

      // Dynamic toggle listeners
      const eis = document.getElementById('eventIsPaidSelect');
      const pfg = document.getElementById('paymentFieldsGroup');
      if (eis && pfg && !eis.dataset.bound) {
        eis.dataset.bound = 'true';
        eis.addEventListener('change', () => { pfg.style.display = eis.value === 'PAID' ? 'block' : 'none'; });
      }

      const tts = document.getElementById('teamTypeSelect');
      const tsf = document.getElementById('teamSizeFields');
      if (tts && tsf && !tts.dataset.bound) {
        tts.dataset.bound = 'true';
        tts.addEventListener('change', () => { tsf.style.display = (tts.value === 'team' || tts.value === 'both') ? 'block' : 'none'; });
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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

        // Reset payment & team toggles
        const pfg = document.getElementById('paymentFieldsGroup');
        if (pfg) pfg.style.display = 'none';
        const eis = document.getElementById('eventIsPaidSelect');
        if (eis) {
          eis.value = 'FREE';
          if (!eis.dataset.bound) {
            eis.dataset.bound = 'true';
            eis.addEventListener('change', () => { pfg.style.display = eis.value === 'PAID' ? 'block' : 'none'; });
          }
        }

        const tsf = document.getElementById('teamSizeFields');
        if (tsf) tsf.style.display = 'none';
        const tts = document.getElementById('teamTypeSelect');
        if (tts) {
          tts.value = 'individual';
          if (!tts.dataset.bound) {
            tts.dataset.bound = 'true';
            tts.addEventListener('change', () => { tsf.style.display = (tts.value === 'team' || tts.value === 'both') ? 'block' : 'none'; });
          }
        }
      });

      document.getElementById('modalCloseBtn').addEventListener('click', () => document.getElementById('eventModal').classList.remove('open'));
      document.getElementById('eventCancelBtn').addEventListener('click', () => document.getElementById('eventModal').classList.remove('open'));

      document.getElementById('eventForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const form = ev.target;
        
        const isPaidVal = form.querySelector('[name="isPaid"]').value;
        const isPaid = isPaidVal === 'PAID';
        const ticketPrice = isPaid ? (parseFloat(form.querySelector('[name="ticketPrice"]').value) || 0) : 0;
        const upiId = isPaid ? form.querySelector('[name="upiId"]').value.trim() : '';
        const upiName = isPaid ? (form.querySelector('[name="upiName"]').value.trim() || 'SPEC E-CELL') : '';

        const teamType = form.querySelector('[name="teamType"]').value;
        const isTeam = teamType === 'team' || teamType === 'both';
        const rawBanner = form.querySelector('[name="bannerImage"]').value.trim();
        
        const minSz = isTeam ? parseInt(form.querySelector('[name="minTeamSize"]').value) || 2 : 1;
        const maxSz = isTeam ? parseInt(form.querySelector('[name="maxTeamSize"]').value) || 5 : 1;
        
        if (isTeam && maxSz < minSz) {
          alert('Max Team Size cannot be smaller than Min Team Size! Please adjust it and try again.');
          return;
        }

        const data = {
          title: form.querySelector('[name="title"]').value.trim(),
          status: form.querySelector('[name="status"]').value,
          date: form.querySelector('[name="date"]').value,
          time: form.querySelector('[name="time"]').value.trim(),
          venue: form.querySelector('[name="venue"]').value.trim(),
          bannerImage: rawBanner ? formatImageUrl(rawBanner) : 'images/events/event-1.jpg',
          registrationDeadline: form.querySelector('[name="registrationDeadline"]').value,
          description: form.querySelector('[name="description"]').value.trim(),
          isPaid,
          ticketPrice,
          upiId,
          upiName,
          teamType,
          minTeamSize: minSz,
          maxTeamSize: maxSz,
          whatsappLink: form.querySelector('[name="whatsappLink"]').value.trim(),
        };

        const saveBtn = form.querySelector('[type="submit"]');
        saveBtn.disabled = true; saveBtn.textContent = 'Saving...';
        try {
          if (currentEditId) {
            await update('events', currentEditId, data);
          } else {
            await create('events', data);
          }
          document.getElementById('eventModal').classList.remove('open');
          cmsEvents = await getAll('events', { orderByField: 'createdAt', orderDir: 'desc' });
          renderEventsTable();
        } catch (err) { console.error(err); alert('Action failed: ' + err.message); }
        finally { saveBtn.disabled = false; saveBtn.textContent = 'Save Event'; }
      });
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
  }, 50);

  return `
    <div>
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
        <div class="admin-modal" style="max-width:680px;">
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
              <div class="form-group"><label>Event Time *</label><input type="text" name="time" placeholder="e.g. 10:00 AM" required></div>
              <div class="form-group"><label>Venue *</label><input type="text" name="venue" required></div>
            </div>
            <div class="form-group"><label>Registration Deadline *</label><input type="date" name="registrationDeadline" required></div>
            <div class="form-group"><label>Banner Image URL</label><input type="text" name="bannerImage" placeholder="Google Drive link or direct URL"></div>

            <!-- ── PAYMENT SETTINGS SECTION ── -->
            <div style="border:1px solid var(--admin-border);border-radius:0.75rem;padding:1.25rem;background:rgba(255,255,255,0.02);margin-bottom:1rem;">
              <p style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#fbbf24;margin-bottom:1rem;font-weight:600;">💳 Payment Settings</p>
              <div class="form-group" style="margin-bottom:1rem;">
                <label>Event Entry Type *</label>
                <select name="isPaid" id="eventIsPaidSelect" style="width:100%;">
                  <option value="FREE" selected>🎟️ Free Event (₹0 Entry Fee)</option>
                  <option value="PAID">💰 Paid Event (Requires UPI Fee)</option>
                </select>
              </div>
              <div id="paymentFieldsGroup" style="display:none;">
                <div class="grid grid-cols-2 gap-4" style="margin-bottom:1rem;">
                  <div class="form-group">
                    <label>Ticket Price (₹) *</label>
                    <input type="number" name="ticketPrice" min="0" step="1" placeholder="99" style="width:100%;">
                  </div>
                  <div class="form-group">
                    <label>UPI ID *</label>
                    <input type="text" name="upiId" placeholder="spececell@upi" style="width:100%;">
                  </div>
                </div>
                <div class="form-group">
                  <label>UPI Payee Name</label>
                  <input type="text" name="upiName" placeholder="SPEC E-CELL" style="width:100%;">
                </div>
                <div style="background:rgba(251,191,36,0.07);border:1px solid rgba(251,191,36,0.2);border-radius:0.5rem;padding:0.875rem;margin-top:0.75rem;">
                  <p style="font-size:0.75rem;color:#fbbf24;margin:0;">📲 The site will automatically generate a dynamic UPI QR Code and a 1-tap mobile payment link (`upi://pay`) for attendees to pay ₹ amount directly to your UPI ID!</p>
                </div>
              </div>
            </div>

            <!-- ── TEAM SIZE SECTION (like Google Form) ── -->
            <div style="border:1px solid var(--admin-border);border-radius:0.75rem;padding:1.25rem;background:rgba(255,255,255,0.02);">
              <p style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#fbbf24;margin-bottom:1rem;font-weight:600;">⚙️ Participation Settings</p>
              <div class="form-group" style="margin-bottom:1rem;">
                <label>Participation Type *</label>
                <select name="teamType" id="teamTypeSelect" style="width:100%;">
                  <option value="individual">👤 Individual</option>
                  <option value="team">👥 Team</option>
                  <option value="both">🔄 Both (Individual or Team)</option>
                </select>
                <span style="font-size:0.75rem;color:var(--admin-text-muted);margin-top:0.4rem;display:block;">Sets how participants register for this event.</span>
              </div>
              <div id="teamSizeFields" style="display:none;">
                <div class="grid grid-cols-2 gap-4">
                  <div class="form-group">
                    <label>Min Team Size</label>
                    <input type="number" name="minTeamSize" min="1" max="20" value="2" style="width:100%;">
                    <span style="font-size:0.75rem;color:var(--admin-text-muted);margin-top:0.4rem;display:block;">Minimum members per team</span>
                  </div>
                  <div class="form-group">
                    <label>Max Team Size</label>
                    <input type="number" name="maxTeamSize" min="1" max="20" value="5" style="width:100%;">
                    <span style="font-size:0.75rem;color:var(--admin-text-muted);margin-top:0.4rem;display:block;">Maximum members per team</span>
                  </div>
                </div>
                <div style="background:rgba(251,191,36,0.07);border:1px solid rgba(251,191,36,0.2);border-radius:0.5rem;padding:0.875rem;margin-top:0.5rem;">
                  <p style="font-size:0.75rem;color:#fbbf24;margin:0;">📋 The registration form will ask team leaders to list all member names + roll numbers within the set size range.</p>
                </div>
              </div>
            </div>

            <div class="form-group"><label>Description *</label><textarea name="description" rows="4" required placeholder="Brief description of the event, what participants can expect, prizes, etc."></textarea></div>
            <div class="form-group"><label>WhatsApp Group Link</label><input type="url" name="whatsappLink" placeholder="https://chat.whatsapp.com/..."></div>
            <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:2rem;">
              <button type="button" class="admin-btn admin-btn-secondary" id="eventCancelBtn">Cancel</button>
              <button type="submit" class="admin-btn admin-btn-primary">Save Event</button>
            </div>
          </form>
        </div>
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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
          coverImage: formatImageUrl(form.querySelector('[name="coverImage"]').value.trim()) || 'images/gallery/gallery-1.jpg',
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
      });
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
  }, 50);

  return `
    <div>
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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
          photoUrl: formatImageUrl(form.querySelector('[name="photoUrl"]').value.trim()) || 'images/team/member-1.jpg',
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
      });
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
  }, 50);

  return `
    <div>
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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
          imageUrl: formatImageUrl(form.querySelector('[name="imageUrl"]').value.trim()),
          order: parseInt(form.querySelector('[name="order"]').value) || 0,
        };

        try {
          await create('gallery', data);
          document.getElementById('galleryModal').classList.remove('open');
          cmsGallery = await getAll('gallery', { orderByField: 'order' });
          renderGalleryGrid();
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
      });
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
  }, 50);

  return `
    <div>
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
  }, 50);

  return `
    <div>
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
    </div>
  `;
}

// ── Registrations ──────────────────────────────────────────────────

// Generate QR code URL for a registration (using QuickChart API)
function getQRUrl(code, size = 200) {
  return `https://quickchart.io/qr?size=${size}x${size}&text=${encodeURIComponent(code)}&margin=1`;
}

// Show QR Pass preview modal
function showQRPassModal(r) {
  let modal = document.getElementById('qrPassModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'qrPassModal';
    modal.className = 'admin-modal-overlay';
    document.body.appendChild(modal);
  }
  const qrUrl = getQRUrl(r.confirmationCode || r.id);
  modal.innerHTML = `
    <div class="admin-modal" style="max-width:420px;">
      <div class="modal-header">
        <h3 class="modal-title">QR Event Pass</h3>
        <button onclick="document.getElementById('qrPassModal').classList.remove('open')" class="modal-close">✕</button>
      </div>
      <div style="text-align:center;padding:1.5rem 0;">
        <div style="background:#000;border-radius:1rem;padding:1.5rem;display:inline-block;border:1px solid rgba(255,255,255,0.15);margin-bottom:1.5rem;">
          <img src="${qrUrl}" alt="QR Code" style="width:160px;height:160px;display:block;border-radius:0.5rem;">
        </div>
        <div style="background:rgba(251,191,36,0.08);border:1px solid rgba(251,191,36,0.25);border-radius:1rem;padding:1.25rem;margin-bottom:1.5rem;text-align:left;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
            <div><span style="font-size:0.65rem;text-transform:uppercase;color:#fbbf24;display:block;">Name</span><strong style="font-size:0.875rem;color:#fff;">${r.name}</strong></div>
            <div><span style="font-size:0.65rem;text-transform:uppercase;color:#fbbf24;display:block;">Roll No</span><strong style="font-size:0.875rem;color:#fff;">${r.studentId || 'N/A'}</strong></div>
            <div><span style="font-size:0.65rem;text-transform:uppercase;color:#fbbf24;display:block;">Event</span><strong style="font-size:0.875rem;color:#fff;">${r.eventTitle || 'Event'}</strong></div>
            <div><span style="font-size:0.65rem;text-transform:uppercase;color:#fbbf24;display:block;">Code</span><strong style="font-family:monospace;font-size:0.875rem;color:#34d399;">${r.confirmationCode || r.id}</strong></div>
          </div>
        </div>
        <button id="qrSendEmailBtn" class="admin-btn admin-btn-primary" style="width:100%;justify-content:center;margin-bottom:0.75rem;">📧 Send Pass to ${r.email}</button>
        <p style="font-size:0.7rem;color:var(--admin-text-muted);">Email will be sent via EmailJS. Configure keys in Settings → Email Config.</p>
      </div>
    </div>`;
  modal.classList.add('open');
  modal.querySelector('#qrSendEmailBtn').addEventListener('click', () => sendPassEmail(r));
}

// Send email via Google Apps Script Web App
async function sendPassEmail(r) {
  // Use local storage or default to the provided GAS URL
  const scriptUrl = localStorage.getItem('ecell_gas_url') || 'https://script.google.com/macros/s/AKfycbyOAeD5yHjRfr_EjaF78QkhyUw9bYTHpAPwF_hGqB9sMrTmUfQaj4WEOTomxhRZ6i-7/exec';
  if (!scriptUrl) {
    alert('Email automation not configured. Go to Settings to set your Google Apps Script URL.');
    return;
  }
  const btn = document.getElementById('qrSendEmailBtn');
  btn.disabled = true; btn.textContent = 'Sending...';
  try {
    const eventObj = cmsEvents.find(e => String(e.id) === String(r.eventId)) || {};
    const payload = {
      to_email: r.email,
      to_name: r.name,
      event_title: r.eventTitle || 'E-Cell Event',
      confirmation_code: r.confirmationCode || r.id,
      qr_url: getQRUrl(r.confirmationCode || r.id, 300),
      whatsapp_link: eventObj.whatsappLink || ''
    };
    
    // GAS requires text/plain and no-cors to prevent CORS preflight blocks
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    
    btn.textContent = '✓ Email Sent!';
    btn.style.background = 'rgba(52,211,153,0.2)';
    btn.style.borderColor = 'rgba(52,211,153,0.4)';
    btn.style.color = '#34d399';
    await update('registrations', r.id, { emailSent: true });
    r.emailSent = true;
    renderRegistrationsTable();
  } catch(e) {
    btn.disabled = false; btn.textContent = '📧 Send Pass to ' + r.email;
    alert('Email failed: ' + (e.message || JSON.stringify(e)));
  }
}

// Bulk send emails with custom animated UI modal
async function sendAllPasses() {
  const scriptUrl = localStorage.getItem('ecell_gas_url') || 'https://script.google.com/macros/s/AKfycbyOAeD5yHjRfr_EjaF78QkhyUw9bYTHpAPwF_hGqB9sMrTmUfQaj4WEOTomxhRZ6i-7/exec';
  if (!scriptUrl) {
    alert('Email automation not configured. Go to Settings to set your Google Apps Script URL.');
    return;
  }
  const approved = cmsRegistrations.filter(r => r.status === 'APPROVED' && !r.emailSent);
  
  // Create beautiful progress modal
  let modal = document.getElementById('bulkEmailModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'bulkEmailModal';
    modal.className = 'admin-modal-overlay';
    document.body.appendChild(modal);
  }
  
  if (!approved.length) {
    modal.innerHTML = `
      <div class="admin-modal" style="max-width:400px;text-align:center;">
        <div style="font-size:3rem;margin-bottom:1rem;">🙌</div>
        <h3 style="font-family:'Space Grotesk',sans-serif;font-size:1.5rem;color:#fff;margin-bottom:0.5rem;">All Caught Up!</h3>
        <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-bottom:1.5rem;">There are no new approved registrations waiting for an email pass.</p>
        <button onclick="document.getElementById('bulkEmailModal').classList.remove('open')" class="admin-btn admin-btn-secondary" style="width:100%;justify-content:center;">Close</button>
      </div>`;
    modal.classList.add('open');
    return;
  }
  
  modal.innerHTML = `
    <div class="admin-modal" style="max-width:400px;text-align:center;">
      <div style="width:4rem;height:4rem;border-radius:50%;background:rgba(251,191,36,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 1.5rem;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
      </div>
      <h3 style="font-family:'Space Grotesk',sans-serif;font-size:1.5rem;color:#fff;margin-bottom:0.5rem;">Send ${approved.length} Emails?</h3>
      <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-bottom:1.5rem;">This will generate unique QR passes and email them to all recently approved participants.</p>
      
      <div id="bulkEmailProgress" style="display:none;margin-bottom:1.5rem;">
        <div style="height:0.5rem;background:rgba(255,255,255,0.1);border-radius:999px;overflow:hidden;margin-bottom:0.75rem;">
          <div id="bulkEmailBar" style="height:100%;width:0%;background:linear-gradient(90deg,#10b981,#34d399);transition:width 0.3s ease;"></div>
        </div>
        <p id="bulkEmailStatusText" style="font-size:0.75rem;color:#34d399;font-weight:600;margin:0;">Sending 0 of ${approved.length}...</p>
      </div>
      
      <div id="bulkEmailActions" style="display:flex;gap:1rem;">
        <button id="bulkEmailCancelBtn" onclick="document.getElementById('bulkEmailModal').classList.remove('open')" class="admin-btn admin-btn-secondary" style="flex:1;justify-content:center;">Cancel</button>
        <button id="bulkEmailConfirmBtn" class="admin-btn admin-btn-primary" style="flex:1;justify-content:center;">Send Now</button>
      </div>
    </div>`;
  modal.classList.add('open');

  document.getElementById('bulkEmailConfirmBtn').addEventListener('click', async () => {
    document.getElementById('bulkEmailActions').style.display = 'none';
    document.getElementById('bulkEmailProgress').style.display = 'block';
    const bar = document.getElementById('bulkEmailBar');
    const txt = document.getElementById('bulkEmailStatusText');
    
    let sent = 0;
    for (const r of approved) {
      try {
        const eventObj = cmsEvents.find(e => String(e.id) === String(r.eventId)) || {};
        const payload = {
          to_email: r.email, to_name: r.name, event_title: r.eventTitle || 'E-Cell Event',
          confirmation_code: r.confirmationCode || r.id, qr_url: getQRUrl(r.confirmationCode || r.id, 300),
          whatsapp_link: eventObj.whatsappLink || ''
        };
        await fetch(scriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        await update('registrations', r.id, { emailSent: true });
        r.emailSent = true;
        sent++;
        bar.style.width = `${(sent / approved.length) * 100}%`;
        txt.textContent = `Sent ${sent} of ${approved.length}...`;
      } catch(e) { console.error('Failed for', r.email, e); }
      await new Promise(res => setTimeout(res, 500)); // Delay between emails to avoid hitting GAS limits
    }
    
    modal.innerHTML = `
      <div class="admin-modal" style="max-width:400px;text-align:center;">
        <div style="width:4rem;height:4rem;border-radius:50%;background:linear-gradient(135deg,rgba(6,78,59,0.6),rgba(16,185,129,0.3));border:2px solid rgba(52,211,153,0.5);display:flex;align-items:center;justify-content:center;margin:0 auto 1.5rem;animation:fadeInUp 0.4s ease;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h3 style="font-family:'Space Grotesk',sans-serif;font-size:1.5rem;color:#fff;margin-bottom:0.5rem;">Success!</h3>
        <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-bottom:1.5rem;">Successfully sent ${sent} QR pass emails.</p>
        <button onclick="document.getElementById('bulkEmailModal').classList.remove('open')" class="admin-btn admin-btn-primary" style="width:100%;justify-content:center;">Done</button>
      </div>`;
    
    cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
    renderRegistrationsTable();
  });
}

let regFilter = 'ALL';
let statusFilter = 'ALL';
let passFilter = 'ALL';
let attendanceFilter = 'ALL';

function renderRegistrationsTable() {
  const tbody = document.getElementById('registrationsCMSBody');
  if (!tbody) return;
  
  // Apply all filters
  const filtered = cmsRegistrations.filter(r => {
    const matchEvent = regFilter === 'ALL' || r.eventTitle === regFilter;
    const matchStatus = statusFilter === 'ALL' || 
                        (statusFilter === 'APPROVED' && r.status === 'APPROVED') ||
                        (statusFilter === 'PENDING' && r.status !== 'APPROVED');
    const matchPass = passFilter === 'ALL' || 
                     (passFilter === 'SENT' && r.emailSent) || 
                     (passFilter === 'PENDING' && !r.emailSent && r.status === 'APPROVED');
    const matchAtt = attendanceFilter === 'ALL' ||
                     (attendanceFilter === 'ATTENDED' && r.attended) ||
                     (attendanceFilter === 'UNSCANNED' && !r.attended);
    return matchEvent && matchStatus && matchPass && matchAtt;
  });

  // Update dynamic stats
  const statTotal = document.getElementById('statTotal');
  const statApproved = document.getElementById('statApproved');
  const statPending = document.getElementById('statPending');
  const statEmails = document.getElementById('statEmails');
  
  if (statTotal) statTotal.textContent = filtered.length;
  if (statApproved) statApproved.textContent = filtered.filter(r => r.status === 'APPROVED').length;
  if (statPending) statPending.textContent = filtered.filter(r => r.status !== 'APPROVED').length;
  if (statEmails) statEmails.textContent = filtered.filter(r => r.emailSent).length;

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="11" style="text-align:center;padding:3rem;color:var(--admin-text-muted);">No registrations found for this filter.</td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map((r, idx) => {
    const isApp = r.status === 'APPROVED';
    const isPaid = Boolean(r.isPaidEvent || (r.ticketPrice && parseFloat(r.ticketPrice) > 0));
    const payBadge = isPaid
      ? `<span class="badge ${r.paymentStatus === 'PAID' ? 'badge-success' : 'badge-warning'}">₹${r.ticketPrice} Paid</span>`
      : `<span class="badge" style="background:rgba(255,255,255,0.1);color:#a3a3a3;">Free Entry</span>`;
    
    const utrInfo = isPaid && r.utrNumber
      ? `<div style="font-size:0.75rem;margin-top:0.25rem;font-family:monospace;color:#fbbf24;user-select:all;">UTR: ${r.utrNumber}</div>`
      : '';

    return `
      <tr>
        <td>${idx+1}</td>
        <td style="font-weight:600;">${r.name}${r.teamName ? `<br><small style="color:var(--admin-primary);font-weight:500;white-space:nowrap;">Team: ${r.teamName}</small>` : ''}${r.teamMembers ? `<br><small style="color:var(--admin-text-muted);font-weight:400;font-size:0.7rem;display:block;max-width:200px;overflow:hidden;text-overflow:ellipsis;">Members: ${r.teamMembers}</small>` : ''}</td>
        <td>${r.phone || 'N/A'}</td>
        <td>${r.studentId || 'N/A'}</td>
        <td>${r.email}</td>
        <td>${r.eventTitle || '—'}</td>
        <td>${payBadge}${utrInfo}</td>
        <td><span class="badge ${isApp ? 'badge-success' : 'badge-warning'}">${r.status || 'PENDING'}</span></td>
        <td style="text-align:center;">
          ${r.emailSent ? '<span style="color:#34d399;font-size:0.75rem;">✓ Sent</span>' : '<span style="color:#a3a3a3;font-size:0.75rem;">—</span>'}
        </td>
        <td style="text-align:center;">
          ${r.attended ? '<span style="color:#34d399;font-size:0.75rem;">✔️</span>' : '<span style="color:#fbbf24;font-size:0.75rem;">⏳</span>'}
        </td>
        <td>
          <button class="admin-btn admin-btn-secondary admin-btn-sm view-qr" data-idx="${cmsRegistrations.indexOf(r)}" title="Preview QR Pass">🎫 QR</button>
          ${!isApp ? `<button class="admin-btn admin-btn-primary admin-btn-sm approve-reg" data-id="${r.id}">✓ Approve</button>` : ''}
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-reg" data-id="${r.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.view-qr').forEach(btn => {
    btn.addEventListener('click', () => showQRPassModal(cmsRegistrations[parseInt(btn.dataset.idx)]));
  });
  tbody.querySelectorAll('.approve-reg').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await update('registrations', btn.dataset.id, { status: 'APPROVED', paymentStatus: 'PAID' });
        cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
        renderRegistrationsTable();
      } catch (err) { alert('Action failed: ' + err.message); }
    });
  });
  tbody.querySelectorAll('.delete-reg').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete registration?')) {
        try {
          await remove('registrations', btn.dataset.id);
          cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
          renderRegistrationsTable();
        } catch (err) { alert('Action failed: ' + err.message); }
      }
    });
  });
}

async function RegistrationsView() {
  setTimeout(async () => {
    try {
      cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
      // Ensure cmsEvents is loaded so email dispatch can look up the whatsappLink
      if (cmsEvents.length === 0) {
        cmsEvents = await getAll('events');
      }
      renderRegistrationsTable();
      // Event filter tabs
      const events = [...new Set(cmsRegistrations.map(r => r.eventTitle).filter(Boolean))];
      const tabs = document.getElementById('regFilterTabs');
      if (tabs) {
        tabs.innerHTML = ['ALL', ...events].map(e =>
          `<button class="reg-tab ${e === regFilter ? 'active' : ''}" data-ev="${e}">${e === 'ALL' ? '📋 All Events' : e}</button>`
        ).join('');
        tabs.querySelectorAll('.reg-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            regFilter = btn.dataset.ev;
            tabs.querySelectorAll('.reg-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderRegistrationsTable();
          });
        });
      }
      // Pass filter tabs
      const passTabs = document.getElementById('passFilterTabs');
      if (passTabs) {
        passTabs.querySelectorAll('.reg-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            passFilter = btn.dataset.passFilter;
            passTabs.querySelectorAll('.reg-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderRegistrationsTable();
          });
        });
      }
      // Status filter tabs
      const statusTabs = document.getElementById('statusFilterTabs');
      if (statusTabs) {
        statusTabs.querySelectorAll('.reg-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            statusFilter = btn.dataset.statusFilter;
            statusTabs.querySelectorAll('.reg-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderRegistrationsTable();
          });
        });
      }
      // Attendance filter tabs
      const attTabs = document.getElementById('attendanceFilterTabs');
      if (attTabs) {
        attTabs.querySelectorAll('.reg-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            attendanceFilter = btn.dataset.attFilter;
            attTabs.querySelectorAll('.reg-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderRegistrationsTable();
          });
        });
      }
    } catch (err) { alert('Action failed: ' + err.message); }
  }, 50);

  const approvedCount = cmsRegistrations.filter(r => r.status === 'APPROVED').length;
  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Registrations</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">View registrations, preview QR passes, and send confirmation emails</p>
        </div>
        <div style="display:flex;gap:0.75rem;align-items:center;">
          <button id="sendAllPassesBtn" class="admin-btn admin-btn-primary" onclick="sendAllPasses()">📧 Send All Passes</button>
          <button class="admin-btn admin-btn-secondary" onclick="exportFilteredCSV()">📥 Export Data</button>
          <button class="admin-btn admin-btn-danger" onclick="deleteFilteredData()">🗑️ Delete Filtered</button>
        </div>
      </div>

      <!-- Filters -->
      <div id="regFilterTabs" style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;"></div>
      
      <div id="statusFilterTabs" style="display:flex;gap:0.5rem;margin-bottom:1rem;">
        <button class="reg-tab ${statusFilter === 'ALL' ? 'active' : ''}" data-status-filter="ALL">All Statuses</button>
        <button class="reg-tab ${statusFilter === 'APPROVED' ? 'active' : ''}" data-status-filter="APPROVED">Approved ✓</button>
        <button class="reg-tab ${statusFilter === 'PENDING' ? 'active' : ''}" data-status-filter="PENDING">Pending ⏳</button>
      </div>

      <div id="passFilterTabs" style="display:flex;gap:0.5rem;margin-bottom:1rem;">
        <button class="reg-tab ${passFilter === 'ALL' ? 'active' : ''}" data-pass-filter="ALL">All Passes</button>
        <button class="reg-tab ${passFilter === 'PENDING' ? 'active' : ''}" data-pass-filter="PENDING">Pending Pass ⏳</button>
        <button class="reg-tab ${passFilter === 'SENT' ? 'active' : ''}" data-pass-filter="SENT">Pass Sent ✓</button>
      </div>

      <div id="attendanceFilterTabs" style="display:flex;gap:0.5rem;margin-bottom:1.5rem;">
        <button class="reg-tab ${attendanceFilter === 'ALL' ? 'active' : ''}" data-att-filter="ALL">All Attendance</button>
        <button class="reg-tab ${attendanceFilter === 'ATTENDED' ? 'active' : ''}" data-att-filter="ATTENDED">Attended ✔️</button>
        <button class="reg-tab ${attendanceFilter === 'UNSCANNED' ? 'active' : ''}" data-att-filter="UNSCANNED">Unscanned ⏳</button>
      </div>

      <!-- Stats row -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;margin-bottom:1.5rem;">
        <div class="stat-card"><span class="stat-card-label">Total</span><span class="stat-card-value" id="statTotal">${cmsRegistrations.length}</span></div>
        <div class="stat-card"><span class="stat-card-label">Approved</span><span class="stat-card-value" id="statApproved" style="color:#34d399;">${approvedCount}</span></div>
        <div class="stat-card"><span class="stat-card-label">Pending</span><span class="stat-card-value" id="statPending" style="color:#fbbf24;">${cmsRegistrations.length - approvedCount}</span></div>
        <div class="stat-card"><span class="stat-card-label">Emails Sent</span><span class="stat-card-value" id="statEmails">${cmsRegistrations.filter(r=>r.emailSent).length}</span></div>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead><tr><th>#</th><th>Name</th><th>Phone</th><th>Roll No</th><th>Email</th><th>Event</th><th>Payment / UTR</th><th>Status</th><th>Pass Email</th><th>Attendance</th><th>Actions</th></tr></thead>
          <tbody id="registrationsCMSBody"><tr><td colspan="11" style="text-align:center;">Loading...</td></tr></tbody>
        </table>
      </div>
    </main>
  `;
}

// ── Registration Export & Delete Handlers ────────────────────────────

window.exportFilteredCSV = () => {
  const tbody = document.getElementById('registrationsCMSBody');
  if (!tbody || tbody.innerHTML.includes('Loading...')) return alert('Please wait for registrations to load.');
  
  const filtered = cmsRegistrations.filter(r => {
    const matchEvent = regFilter === 'ALL' || r.eventTitle === regFilter;
    const matchStatus = statusFilter === 'ALL' || (statusFilter === 'APPROVED' && r.status === 'APPROVED') || (statusFilter === 'PENDING' && r.status !== 'APPROVED');
    const matchPass = passFilter === 'ALL' || (passFilter === 'SENT' && r.emailSent) || (passFilter === 'PENDING' && !r.emailSent && r.status === 'APPROVED');
    const matchAtt = attendanceFilter === 'ALL' || (attendanceFilter === 'ATTENDED' && r.attended) || (attendanceFilter === 'UNSCANNED' && !r.attended);
    return matchEvent && matchStatus && matchPass && matchAtt;
  });

  if (!filtered.length) return alert('No registrations to export.');

  const headers = ['Name', 'Phone', 'Roll No', 'Email', 'Event', 'Team Name', 'Team Members', 'Ticket Fee', 'UTR Number', 'Payment Status', 'Status', 'Pass Sent', 'Attended', 'Registered At'];
  const csvRows = [headers.join(',')];

  filtered.forEach(r => {
    const row = [
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${(r.phone || '').replace(/"/g, '""')}"`,
      `"${(r.studentId || '').replace(/"/g, '""')}"`,
      `"${(r.email || '').replace(/"/g, '""')}"`,
      `"${(r.eventTitle || '').replace(/"/g, '""')}"`,
      `"${(r.teamName || '').replace(/"/g, '""')}"`,
      `"${(r.teamMembers || '').replace(/"/g, '""')}"`,
      `"${r.ticketPrice || 0}"`,
      `"${(r.utrNumber || '').replace(/"/g, '""')}"`,
      `"${r.paymentStatus || (r.isPaidEvent ? 'UNVERIFIED' : 'PAID')}"`,
      `"${r.status || 'PENDING'}"`,
      r.emailSent ? 'Yes' : 'No',
      r.attended ? 'Yes' : 'No',
      `"${r.createdAt || ''}"`
    ];
    csvRows.push(row.join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `registrations_export_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
};

window.deleteFilteredData = async () => {
  const filtered = cmsRegistrations.filter(r => {
    const matchEvent = regFilter === 'ALL' || r.eventTitle === regFilter;
    const matchPass = passFilter === 'ALL' || (passFilter === 'SENT' && r.emailSent) || (passFilter === 'PENDING' && !r.emailSent && r.status === 'APPROVED');
    const matchAtt = attendanceFilter === 'ALL' || (attendanceFilter === 'ATTENDED' && r.attended) || (attendanceFilter === 'UNSCANNED' && !r.attended);
    return matchEvent && matchPass && matchAtt;
  });

  if (!filtered.length) return alert('No registrations to delete.');
  
  if (!confirm(`WARNING: You are about to permanently delete ${filtered.length} registrations from the database.\\n\\nThis action CANNOT BE UNDONE.\\n\\nAre you absolutely sure?`)) {
    return;
  }

  // Double check
  if (!confirm(`FINAL WARNING: Click OK to delete ${filtered.length} records forever.`)) return;

  const btn = document.querySelector('button[onclick="deleteFilteredData()"]');
  if (btn) btn.textContent = 'Deleting...';

  try {
    for (const r of filtered) {
      await remove('registrations', r.id);
    }
    cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
    renderRegistrationsTable();
    alert(`Successfully deleted ${filtered.length} records.`);
  } catch (err) {
    alert('Error deleting records: ' + err.message);
  } finally {
    if (btn) btn.textContent = '🗑️ Delete Filtered';
  }
};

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
          photoUrl: formatImageUrl(div.querySelector('.lead-photo').value.trim())
        }));

        const facDivs = document.querySelectorAll('#facContainer > div');
        cmsHomepage.faculty = Array.from(facDivs).map(div => ({
          name: div.querySelector('.fac-name').value.trim(),
          role: div.querySelector('.fac-role').value.trim(),
          photoUrl: formatImageUrl(div.querySelector('.fac-photo').value.trim())
        }));

        try {
          await setSiteContent('homepage', cmsHomepage);
          alert('Homepage layout saved!');
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
      });
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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
      cmsAbout = await getSiteContent('about') || {};
      cmsAbout.statistics = cmsAbout.statistics || [];
      cmsAbout.milestones = cmsAbout.milestones || [];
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
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
      });
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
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
            <h3 style="margin:0;color:var(--admin-primary);">Timeline Editor</h3>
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
      
      // Load local email automation config
      const gasInput = document.getElementById('setGasUrl');
      if (gasInput) gasInput.value = localStorage.getItem('ecell_gas_url') || '';

      document.getElementById('cmsSettingsForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const data = {
          logoUrl: document.getElementById('setLogo').value.trim(),
          socialInsta: document.getElementById('setInsta').value.trim(),
          socialLinkedin: document.getElementById('setLinkedin').value.trim(),
          collegeWeb: document.getElementById('setCollege').value.trim()
        };
        
        // Save local email automation config
        if (gasInput) localStorage.setItem('ecell_gas_url', gasInput.value.trim());

        try {
          await setSiteContent('settings', data);
          alert('Settings updated!');
        } catch (err) { console.error(err); alert("Action failed: " + err.message); }
      });
    } catch (err) { console.error(err); alert("Action failed: " + err.message); }
  }, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Settings</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;">Configure global logos, social channels, and automations</p>
        </div>
      </div>
      <form id="cmsSettingsForm" style="max-width:36rem;padding-bottom:4rem;" class="space-y-6">
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <h3 class="font-display font-bold text-white mb-4" style="color:var(--admin-primary);">📧 Email Automation</h3>
          <p style="color:var(--admin-text-muted);font-size:0.75rem;margin-bottom:1rem;line-height:1.5;">Connect Google Apps Script to send free QR Pass emails directly from your Gmail account.</p>
          <div class="form-group">
            <label>Google Web App URL (GAS)</label>
            <input type="url" id="setGasUrl" placeholder="https://script.google.com/macros/s/..../exec" style="font-family:monospace;font-size:0.8rem;">
          </div>
        </div>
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



