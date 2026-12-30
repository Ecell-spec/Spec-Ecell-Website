/* ======================================================================
   SPEC E-CELL Public Site — SPA Hash Router
   ====================================================================== */

import * as PublicViews from './views.js';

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
  x: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
};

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
      <img src="images/ecell-logo.png" alt="E-CELL Logo" class="navbar-logo">
      <span class="navbar-brand">SPEC E-CELL</span>
    </a>
    <ul class="navbar-links">
      <li><a href="#/" class="${currentHash === '' || currentHash === '#/' || currentHash === '#/contact' ? 'active' : ''}">Home</a></li>
      <li><a href="#/about" class="${currentHash === '#/about' ? 'active' : ''}">About Us</a></li>
      <li><a href="#/events" class="${currentHash === '#/events' ? 'active' : ''}">Events</a></li>
      <li><a href="#/team" class="${currentHash === '#/team' ? 'active' : ''}">Our Team</a></li>
      <li><a href="#/blog" class="${currentHash === '#/blog' ? 'active' : ''}">Blog</a></li>
      <li><a href="#/contact" id="navContactLink">Contact</a></li>
    </ul>
    <button class="navbar-toggle" onclick="window.toggleMobileMenu()" aria-label="Toggle menu">
      ${Icons.menu}
    </button>
  `;

  // Bind contact scroll click
  const cLink = nav.querySelector('#navContactLink');
  if (cLink) {
    cLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.hash = '#/contact';
    });
  }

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
    <a href="#/" onclick="window.toggleMobileMenu()">Home</a>
    <a href="#/about" onclick="window.toggleMobileMenu()">About Us</a>
    <a href="#/events" onclick="window.toggleMobileMenu()">Events</a>
    <a href="#/team" onclick="window.toggleMobileMenu()">Our Team</a>
    <a href="#/blog" onclick="window.toggleMobileMenu()">Blog</a>
    <a href="#/contact" onclick="window.toggleMobileMenu(); window.location.hash='#/contact';">Contact</a>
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

// ── SPA HASH ROUTER ────────────────────────────────────────────────

async function router() {
  const fullHash = window.location.hash || '#/';
  const qIdx = fullHash.indexOf('?');
  let path = (qIdx !== -1 ? fullHash.slice(0, qIdx) : fullHash).trim().toLowerCase();
  const queryStr = qIdx !== -1 ? fullHash.slice(qIdx + 1) : '';

  const hashParams = new URLSearchParams(queryStr);
  const searchParams = new URLSearchParams(window.location.search);
  let id = hashParams.get('id') || searchParams.get('id');

  if (path.startsWith('#/blog/') || path.startsWith('#/blogs/')) {
    const parts = path.split('/');
    if (parts.length >= 3 && parts[2]) { id = id || parts[2]; path = '#/blog'; }
  }
  if (path === '#/blogs') path = '#/blog';
  if (path === '#/event') path = '#/events';
  if (path === '#/home' || path === '') path = '#/';

  const root = document.getElementById('app-root');
  if (!root) return;

  // Render shared header/footer layout elements
  renderNavbar(path);
  renderFooter();

  if (path === '#/' || path === '#/contact') {
    root.innerHTML = await PublicViews.HomeView();
    
    // If routing to #/contact, wait for injection and scroll to the form element
    if (path === '#/contact') {
      setTimeout(() => {
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
          contactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);
    }
  } else if (path === '#/about') {
    root.innerHTML = await PublicViews.AboutView();
  } else if (path === '#/events') {
    root.innerHTML = await PublicViews.EventsView();
  } else if (path === '#/team') {
    root.innerHTML = await PublicViews.TeamView();
  } else if (path === '#/blog') {
    root.innerHTML = await PublicViews.BlogView();
  } else {
    root.innerHTML = `<div style="padding:12rem;text-align:center;font-size:1.5rem;color:#737373;">404 — Page Not Found</div>`;
  }

  // Smooth scroll to top on hash changes, except for contact anchor
  if (path !== '#/contact' && !id) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Bind listeners
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);

export { Icons };
