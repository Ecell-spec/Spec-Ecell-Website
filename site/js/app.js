/* ======================================================================
   SPEC E-CELL SPA — Core Hash Router & Auth Guard
   ====================================================================== */

import { onAuthChange, logoutAdmin } from './firebase-config.js';
import * as PublicViews from './views.js';
import * as AdminViews from './admin-views.js';

// SVG Icons
const Icons = {
  arrowUpRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`,
  chevronDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
  calendar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  mapPin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  sparkles: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
  send: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  helpCircle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  instagram: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
  linkedin: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  x: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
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

let currentUser = null;

// Auth session change listener
onAuthChange(user => {
  currentUser = user;
  router();
});

// ── Shared Layout Component Renderers ──────────────────────────────

function renderNavbar(currentHash) {
  let nav = document.getElementById('spaNavbar');
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'spaNavbar';
    nav.className = 'navbar';
    document.body.prepend(nav);
  }
  
  nav.style.display = 'flex';
  nav.innerHTML = `
    <a href="#/" style="display:flex;align-items:center;gap:0.5rem;">
      <img src="images/logo.png" alt="E-CELL Logo" class="navbar-logo">
      <span class="navbar-brand">SPEC E-CELL</span>
    </a>
    <ul class="navbar-links">
      <li><a href="#/" class="${currentHash === '' || currentHash === '#/' ? 'active' : ''}">Home</a></li>
      <li><a href="#/about" class="${currentHash === '#/about' ? 'active' : ''}">About Us</a></li>
      <li><a href="#/events" class="${currentHash === '#/events' ? 'active' : ''}">Events</a></li>
      <li><a href="#/team" class="${currentHash === '#/team' ? 'active' : ''}">Our Team</a></li>
      <li><a href="#/blog" class="${currentHash === '#/blog' ? 'active' : ''}">Blog</a></li>
    </ul>
    <button class="navbar-toggle" onclick="window.toggleMobileMenu()" aria-label="Toggle menu">
      ${Icons.menu}
    </button>
  `;

  // Prepend Mobile Menu
  let mMenu = document.getElementById('spaMobileMenu');
  if (!mMenu) {
    mMenu = document.createElement('div');
    mMenu.id = 'spaMobileMenu';
    mMenu.className = 'mobile-menu';
    document.body.prepend(mMenu);
  }
  mMenu.innerHTML = `
    <button onclick="window.toggleMobileMenu()" style="position:absolute;top:1.5rem;right:1.5rem;background:none;border:none;color:#fff;cursor:pointer;">${Icons.x}</button>
    <a href="#/">Home</a>
    <a href="#/about">About Us</a>
    <a href="#/events">Events</a>
    <a href="#/team">Our Team</a>
    <a href="#/blog">Blog</a>
  `;
}

window.toggleMobileMenu = function() {
  const menu = document.getElementById('spaMobileMenu');
  if (menu) menu.classList.toggle('open');
};

function renderFooter() {
  let footer = document.getElementById('spaFooter');
  if (!footer) {
    footer = document.createElement('footer');
    footer.id = 'spaFooter';
    footer.className = 'footer';
    document.body.appendChild(footer);
  }
  footer.style.display = 'block';
  footer.innerHTML = `
    <div class="footer-grid">
      <div class="footer-brand">
        <h3>SPEC E-Cell</h3>
        <p>Fostering innovation, entrepreneurship, and leadership among students.</p>
      </div>
      <div class="footer-links">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="#/">Home</a></li>
          <li><a href="#/about">About Us</a></li>
          <li><a href="#/events">Events</a></li>
          <li><a href="#/team">Our Team</a></li>
          <li><a href="#/blog">Blog</a></li>
        </ul>
      </div>
      <div class="footer-links">
        <h4>Connect</h4>
        <ul>
          <li><a href="https://www.instagram.com/ecell.spec/" target="_blank" rel="noopener">Instagram</a></li>
          <li><a href="https://www.linkedin.com/in/e-cell-spec-ba8600379" target="_blank" rel="noopener">LinkedIn</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; ${new Date().getFullYear()} SPEC E-Cell. All rights reserved.</span>
      <span>Designed with premium craft</span>
    </div>
  `;
}

// Render Admin Sidebar
function renderAdminSidebar(currentHash) {
  let sidebar = document.getElementById('spaAdminSidebar');
  if (!sidebar) {
    sidebar = document.createElement('div');
    sidebar.id = 'spaAdminSidebar';
    sidebar.className = 'admin-sidebar';
    document.body.prepend(sidebar);
  }
  
  sidebar.style.display = 'flex';

  const menu = [
    { label: 'Dashboard', hash: '#/admin', icon: Icons.dashboard },
    { label: 'Manage Events', hash: '#/admin/events', icon: Icons.events },
    { label: 'Manage Blogs', hash: '#/admin/blogs', icon: Icons.blogs },
    { label: 'Manage Team', hash: '#/admin/team', icon: Icons.team },
    { label: 'Manage Gallery', hash: '#/admin/gallery', icon: Icons.gallery },
    { label: 'Messages', hash: '#/admin/messages', icon: Icons.messages },
    { label: 'Registrations', hash: '#/admin/registrations', icon: Icons.registrations },
    { label: 'Edit Home', hash: '#/admin/homepage', icon: Icons.home },
    { label: 'Edit About', hash: '#/admin/about', icon: Icons.about },
    { label: 'Settings', hash: '#/admin/settings', icon: Icons.settings },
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
      window.location.hash = '#/admin';
    }
  });
}

// Hide shared layout elements
function hidePublicLayout() {
  const nav = document.getElementById('spaNavbar');
  const footer = document.getElementById('spaFooter');
  if (nav) nav.style.display = 'none';
  if (footer) footer.style.display = 'none';
}

function hideAdminLayout() {
  const sidebar = document.getElementById('spaAdminSidebar');
  if (sidebar) sidebar.style.display = 'none';
  document.body.classList.remove('admin-body');
  const main = document.querySelector('.admin-main');
  if (main) {
    main.style.marginLeft = '0';
  }
}

// ── SPA HASH ROUTER ────────────────────────────────────────────────

async function router() {
  const hash = window.location.hash || '#/';
  const root = document.getElementById('app-root');
  if (!root) return;

  // Toggle admin stylesheet tags or classes
  if (hash.startsWith('#/admin')) {
    hidePublicLayout();
    document.body.classList.add('admin-body');

    // Auth guard check
    if (!currentUser) {
      // User is logged out, render LOGIN
      hideAdminLayout();
      root.innerHTML = AdminViews.AdminLoginView();
      return;
    }

    // User is logged in, show sidebar layout
    renderAdminSidebar(hash);

    // Route checks
    if (hash === '#/admin') {
      root.innerHTML = await AdminViews.AdminDashboardView();
    } else if (hash === '#/admin/events') {
      root.innerHTML = await AdminViews.AdminEventsView();
    } else if (hash === '#/admin/blogs') {
      root.innerHTML = await AdminViews.AdminBlogsView();
    } else if (hash === '#/admin/team') {
      root.innerHTML = await AdminViews.AdminTeamView();
    } else if (hash === '#/admin/gallery') {
      root.innerHTML = await AdminViews.AdminGalleryView();
    } else if (hash === '#/admin/messages') {
      root.innerHTML = await AdminViews.AdminMessagesView();
    } else if (hash === '#/admin/registrations') {
      root.innerHTML = await AdminViews.AdminRegistrationsView();
    } else if (hash === '#/admin/homepage') {
      root.innerHTML = await AdminViews.AdminHomepageView();
    } else if (hash === '#/admin/about') {
      root.innerHTML = await AdminViews.AdminAboutView();
    } else if (hash === '#/admin/settings') {
      root.innerHTML = await AdminViews.AdminSettingsView();
    } else {
      root.innerHTML = `<div style="padding:8rem;text-align:center;">Admin view not found.</div>`;
    }

  } else {
    // Render public pages view
    hideAdminLayout();
    renderNavbar(hash);
    renderFooter();

    if (hash === '#/' || hash === '') {
      root.innerHTML = await PublicViews.HomeView();
    } else if (hash === '#/about') {
      root.innerHTML = await PublicViews.AboutView();
    } else if (hash === '#/events') {
      root.innerHTML = await PublicViews.EventsView();
    } else if (hash === '#/team') {
      root.innerHTML = await PublicViews.TeamView();
    } else if (hash === '#/blog') {
      root.innerHTML = await PublicViews.BlogView();
    } else {
      root.innerHTML = `<div style="padding:12rem;text-align:center;font-size:1.5rem;color:#737373;">404 — Page Not Found</div>`;
    }
  }

  // Smooth scroll to top of view on hash change
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Bind hashchange events
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);

export { Icons };
