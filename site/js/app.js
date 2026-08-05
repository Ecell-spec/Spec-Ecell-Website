/* ======================================================================
   Shared App Logic — Navbar, Footer, Scroll Animations, Icons
   ====================================================================== */

// ── SVG Icons (inline, no external dependencies) ───────────────────

const Icons = {
  arrowUpRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`,
  chevronDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`,
  calendar: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  mapPin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  sparkles: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
  send: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  checkCircle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  alertCircle: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  helpCircle: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  instagram: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
  linkedin: `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  x: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
};

// ── Detect base path for links ─────────────────────────────────────
// Works whether you're at root or inside a folder
function getBasePath() {
  const path = window.location.pathname;
  // If we're in /admin/ subfolder, go up one level for public pages
  if (path.includes('/admin/') || path.includes('/admin\\')) {
    return '../';
  }
  return '';
}

// ── Render Navbar ──────────────────────────────────────────────────

function renderNavbar() {
  const base = getBasePath();
  const currentPage = window.location.pathname.split('/').pop()?.replace('.html', '') || 'index';

  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.innerHTML = `
    <a href="${base}index.html" style="display:flex;align-items:center;gap:0.5rem;">
      <img src="${base}images/logo.png" alt="E-CELL Logo" class="navbar-logo">
      <span class="navbar-brand">SPEC E-CELL</span>
    </a>
    <ul class="navbar-links">
      <li><a href="${base}index.html" class="${currentPage === 'index' ? 'active' : ''}">Home</a></li>
      <li><a href="${base}about.html" class="${currentPage === 'about' ? 'active' : ''}">About Us</a></li>
      <li><a href="${base}events.html" class="${currentPage === 'events' ? 'active' : ''}">Events</a></li>
      <li><a href="${base}team.html" class="${currentPage === 'team' ? 'active' : ''}">Our Team</a></li>
      <li><a href="${base}blog.html" class="${currentPage === 'blog' ? 'active' : ''}">Blog</a></li>
    </ul>
    <button class="navbar-toggle" onclick="toggleMobileMenu()" aria-label="Toggle menu">
      ${Icons.menu}
    </button>
  `;

  document.body.prepend(nav);

  // Mobile menu
  const mobileMenu = document.createElement('div');
  mobileMenu.id = 'mobileMenu';
  mobileMenu.className = 'mobile-menu';
  mobileMenu.innerHTML = `
    <button onclick="toggleMobileMenu()" style="position:absolute;top:1.5rem;right:1.5rem;background:none;border:none;color:#fff;cursor:pointer;">${Icons.x}</button>
    <a href="${base}index.html">Home</a>
    <a href="${base}about.html">About Us</a>
    <a href="${base}events.html">Events</a>
    <a href="${base}team.html">Our Team</a>
    <a href="${base}blog.html">Blog</a>
  `;
  document.body.prepend(mobileMenu);
}

window.toggleMobileMenu = function() {
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.toggle('open');
};

// ── Render Footer ──────────────────────────────────────────────────

function renderFooter() {
  const base = getBasePath();

  const footer = document.createElement('footer');
  footer.className = 'footer';
  footer.innerHTML = `
    <div class="footer-grid">
      <div class="footer-brand">
        <h3>SPEC E-Cell</h3>
        <p>Fostering innovation, entrepreneurship, and leadership among students.</p>
      </div>
      <div class="footer-links">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="${base}index.html">Home</a></li>
          <li><a href="${base}about.html">About Us</a></li>
          <li><a href="${base}events.html">Events</a></li>
          <li><a href="${base}team.html">Our Team</a></li>
          <li><a href="${base}blog.html">Blog</a></li>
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

  document.body.appendChild(footer);
}

// ── Scroll Reveal Animation ────────────────────────────────────────

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '-50px' }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

// ── Marquee Generator ──────────────────────────────────────────────

function renderMarquee(text = 'SPEC', containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const items = Array(30).fill(null).map(() =>
    `<span>${text}</span><span class="marquee-dot"></span>`
  ).join('');

  container.innerHTML = `
    <div class="marquee">
      <div class="marquee-track">${items}</div>
    </div>
  `;
}

// ── Toast Notification ─────────────────────────────────────────────

function showToast(message) {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `${Icons.checkCircle} <span>${message}</span>`;
  toast.classList.add('show');

  setTimeout(() => toast.classList.remove('show'), 5000);
}

// ── Initialize on DOM Ready ────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
  renderFooter();

  // Delay scroll reveal slightly to allow page layout
  setTimeout(initScrollReveal, 100);
});

// ── Export for use in page-specific scripts ─────────────────────────

export { Icons, renderMarquee, showToast, initScrollReveal, getBasePath };
