/* ======================================================================
   Admin CMS Portal Core Utility — Auth Check & Shared UI Injections
   ====================================================================== */

import { onAuthChange, logoutAdmin } from '../../js/firebase-config.js';

// SVG Icon set for Admin CMS
const AdminIcons = {
  dashboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>`,
  events: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  blogs: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  team: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  gallery: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  messages: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
  registrations: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
  settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  home: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  about: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  logout: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`
};

// ── Check session ──────────────────────────────────────────────────

function checkSession(currentPageName) {
  onAuthChange((user) => {
    if (!user && currentPageName !== 'index') {
      // User is logged out, send to login page
      window.location.href = 'index.html';
    } else if (user && currentPageName === 'index') {
      // Already logged in, send to dashboard page
      window.location.href = 'dashboard.html';
    }
  });
}

// ── Render Shared Sidebar Navigation ──────────────────────────────

function renderAdminSidebar(currentPageName) {
  const sidebar = document.createElement('div');
  sidebar.className = 'admin-sidebar';
  
  const menuItems = [
    { name: 'dashboard', label: 'Dashboard', link: 'dashboard.html', icon: AdminIcons.dashboard },
    { name: 'events', label: 'Manage Events', link: 'events.html', icon: AdminIcons.events },
    { name: 'blogs', label: 'Manage Blogs', link: 'blogs.html', icon: AdminIcons.blogs },
    { name: 'team', label: 'Manage Team', link: 'team.html', icon: AdminIcons.team },
    { name: 'gallery', label: 'Manage Gallery', link: 'gallery.html', icon: AdminIcons.gallery },
    { name: 'messages', label: 'Messages', link: 'messages.html', icon: AdminIcons.messages },
    { name: 'registrations', label: 'Registrations', link: 'registrations.html', icon: AdminIcons.registrations },
    { name: 'homepage', label: 'Edit Home', link: 'homepage.html', icon: AdminIcons.home },
    { name: 'about', label: 'Edit About', link: 'about.html', icon: AdminIcons.about },
    { name: 'settings', label: 'Settings', link: 'settings.html', icon: AdminIcons.settings },
  ];

  const linksHtml = menuItems.map(item => `
    <li>
      <a href="${item.link}" class="${currentPageName === item.name ? 'active' : ''}">
        ${item.icon}
        <span class="sidebar-link-text">${item.label}</span>
      </a>
    </li>
  `).join('');

  sidebar.innerHTML = `
    <div class="sidebar-header">
      <img src="../images/logo.png" alt="E-CELL Logo" style="width:24px;height:24px;">
      <span class="sidebar-brand-text" style="font-family:'Space Grotesk',sans-serif;font-weight:700;text-transform:uppercase;font-size:0.875rem;letter-spacing:0.05em;color:#fff;">CMS Portal</span>
    </div>
    <ul class="sidebar-links">
      ${linksHtml}
    </ul>
    <div class="sidebar-footer">
      <a href="#" id="logoutBtn" style="display:flex;align-items:center;gap:0.75rem;padding:0.75rem 1rem;color:var(--admin-text-muted);font-size:0.875rem;border-radius:0.75rem;text-decoration:none;">
        ${AdminIcons.logout}
        <span class="sidebar-link-text">Sign Out</span>
      </a>
    </div>
  `;

  document.body.prepend(sidebar);

  // Attach logout listener
  const btn = document.getElementById('logoutBtn');
  if (btn) {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to sign out of the CMS portal?')) {
        await logoutAdmin();
        window.location.href = 'index.html';
      }
    });
  }
}

// ── Initialize on page load ────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  body.classList.add('admin-body');

  const currentPage = window.location.pathname.split('/').pop()?.replace('.html', '') || 'index';
  
  checkSession(currentPage);

  if (currentPage !== 'index') {
    renderAdminSidebar(currentPage);
  }
});

export { checkSession, AdminIcons };
