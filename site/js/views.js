/* ======================================================================
   SPEC E-CELL SPA — Public Views Builder
   ====================================================================== */

import { Icons } from './app.js';
import { getAll, getSiteContent, create } from './firebase-config.js';

// ── Shared Loader ──────────────────────────────────────────────────
const Loader = `<div style="display:flex;align-items:center;justify-content:center;padding:8rem 0;color:#a3a3a3;font-size:0.875rem;"><span class="live-dot" style="background:#fff;margin-right:0.5rem;width:0.5rem;height:0.5rem;border-radius:50%;"></span>Loading data...</div>`;

// ── Views Cache/State ──────────────────────────────────────────────
let eventsList = [];
let blogsList = [];
let teamMembers = [];
let galleryList = [];
let homepageContent = null;
let aboutContent = null;
let registeredEvents = {};

// ── Utils ──────────────────────────────────────────────────────────
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = event => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
        const MAX_HEIGHT = 1000;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.onerror = error => reject(error);
    };
    reader.onerror = error => reject(error);
  });
}

// ── 1. HOME VIEW ───────────────────────────────────────────────────
async function HomeView() {
  // Return skeleton first, then load data asynchronously
  setTimeout(loadHomeData, 50);

  return `
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-bg">
        <img src="images/SPEC-ECELL.png" alt="SPEC College Building">
        <div class="hero-bg-overlay"></div>
      </div>
    </section>

    <!-- Live Event Registration -->
    <section style="padding:3rem 1.5rem;background:#000;position:relative;z-index:20;">
      <div style="max-width:80rem;margin:0 auto;" id="liveEventBanner">
        ${Loader}
      </div>
    </section>


    <!-- Marquee 1 -->
    <div id="marquee1"></div>

    <!-- Our Support -->
    <section style="padding:8rem 2rem;background:rgba(10,10,10,0.8);border-top:1px solid rgba(255,255,255,0.05);">
      <div style="max-width:80rem;margin:0 auto;">
        <div class="reveal" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;margin-bottom:4rem;gap:1rem;">
          <div>
            <span class="section-label">Institutional Leadership</span>
            <h2 class="section-heading">Our Support</h2>
          </div>
          <p style="color:#a3a3a3;font-size:0.875rem;max-width:28rem;line-height:1.625;">Guided by the vision, wisdom, and steadfast encouragement of our college management.</p>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-5" style="gap:1.5rem;" id="supportGrid">
          ${Loader}
        </div>
      </div>
    </section>

    <!-- Faculty Mentors -->
    <section style="padding:6rem 2rem;background:#000;border-top:1px solid rgba(255,255,255,0.05);">
      <div style="max-width:80rem;margin:0 auto;">
        <div class="reveal" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;margin-bottom:4rem;gap:1rem;">
          <div>
            <span class="section-label">Academic Guidance & Mentorship</span>
            <h2 class="section-heading">Our Faculty Advisors</h2>
          </div>
          <p style="color:#a3a3a3;font-size:0.875rem;max-width:28rem;line-height:1.625;">Guiding student innovation, steering incubation initiatives, and fostering technical excellence.</p>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-5" style="gap:1.5rem;" id="facultyGrid">
          ${Loader}
        </div>
      </div>
    </section>

    <!-- Team Collage Summary -->
    <section style="padding:8rem 2rem;overflow:hidden;border-top:1px solid rgba(255,255,255,0.05);">
      <div style="max-width:80rem;margin:0 auto;display:flex;flex-wrap:wrap;gap:4rem;align-items:flex-start;">
        <div style="flex:0 0 33%;min-width:280px;" class="reveal">
          <h2 class="section-heading" style="margin-bottom:1.5rem;">Meet Our Team</h2>
          <p style="color:#a3a3a3;margin-bottom:2rem;line-height:1.625;">The minds and makers behind the operations. A diverse group of thinkers and doers.</p>
          <a href="#/team" class="btn-outline">
            View All ${Icons.arrowUpRight}
          </a>
        </div>
        <div style="flex:1;min-width:300px;">
          <div id="teamCollageMobile" class="team-collage-mobile" style="display:flex;flex-wrap:wrap;gap:0.75rem;justify-content:center;">
            ${Loader}
          </div>
          <div id="teamCollageDesktop" class="team-collage" style="display:none;">
            ${Loader}
          </div>
        </div>
      </div>
    </section>

    <!-- Marquee 2 -->
    <div id="marquee2"></div>

    <!-- Events summary -->
    <section style="padding:8rem 2rem;background:#0a0a0a;">
      <div style="max-width:80rem;margin:0 auto;">
        <div class="reveal" style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:4rem;">
          <h2 class="section-heading">Events</h2>
          <a href="#/events" style="font-size:0.875rem;text-transform:uppercase;letter-spacing:0.1em;color:#a3a3a3;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:0.25rem;">All Events</a>
        </div>
        <div class="grid md:grid-cols-3" style="gap:2rem;" id="eventsGrid">
          ${Loader}
        </div>
      </div>
    </section>

    <!-- Blogs summary -->
    <section style="padding:8rem 2rem;">
      <div style="max-width:80rem;margin:0 auto;">
        <div class="reveal" style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:4rem;">
          <h2 class="section-heading">Latest Insights</h2>
          <a href="#/blog" style="font-size:0.875rem;text-transform:uppercase;letter-spacing:0.1em;color:#a3a3a3;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:0.25rem;display:flex;align-items:center;gap:0.25rem;">
            View All Insights ${Icons.arrowUpRight}
          </a>
        </div>
        <div class="grid md:grid-cols-2" style="gap:3rem;" id="blogsGrid">
          ${Loader}
        </div>
      </div>
    </section>

    <!-- Gallery Masonry -->
    <section style="padding:8rem 2rem;background:#0a0a0a;">
      <div style="max-width:80rem;margin:0 auto;">
        <h2 class="section-heading reveal" style="margin-bottom:4rem;">Gallery</h2>
        <div class="masonry-grid" id="galleryGrid">
          ${Loader}
        </div>
      </div>
    </section>

    <!-- FAQ Accordion -->
    <section style="padding:8rem 2rem;background:#000;border-top:1px solid rgba(255,255,255,0.05);">
      <div style="max-width:56rem;margin:0 auto;">
        <div class="reveal" style="text-align:center;margin-bottom:4rem;">
          <span class="section-label" style="display:flex;align-items:center;justify-content:center;gap:0.5rem;">
            ${Icons.helpCircle} Frequently Asked Questions
          </span>
          <h2 class="section-heading">Got Questions?</h2>
          <p style="color:#a3a3a3;margin-top:1rem;max-width:32rem;margin-left:auto;margin-right:auto;font-size:0.875rem;">
            Everything you need to know about joining SPEC E-Cell, pitching your startup idea, and accessing incubation resources.
          </p>
        </div>
        <div id="faqList" style="display:flex;flex-direction:column;gap:1rem;">
          <!-- Populated by JS -->
        </div>
      </div>
    </section>

    <!-- Contact Form -->
    <section style="padding:8rem 2rem;border-top:1px solid rgba(255,255,255,0.05);">
      <div style="max-width:80rem;margin:0 auto;display:grid;grid-template-columns:1fr;gap:6rem;@media(min-width:1024px){grid-template-columns:1fr 1fr;}">
        <!-- Connect With Us -->
        <div class="reveal">
          <h2 class="section-heading" style="margin-bottom:3rem;">Connect With Us</h2>
          <div class="grid sm:grid-cols-3" style="gap:1.5rem;">
            <a href="https://www.instagram.com/ecell.spec/" target="_blank" rel="noopener" class="glass-card" style="aspect-ratio:1;border-radius:1rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.75rem;padding:1rem;">
              <div class="glass-corner">${Icons.arrowUpRight}</div>
              ${Icons.instagram}
              <span style="font-size:0.875rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">Instagram</span>
            </a>
            <a href="https://www.linkedin.com/in/e-cell-spec-ba8600379" target="_blank" rel="noopener" class="glass-card" style="aspect-ratio:1;border-radius:1rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.75rem;padding:1rem;">
              <div class="glass-corner">${Icons.arrowUpRight}</div>
              ${Icons.linkedin}
              <span style="font-size:0.875rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">LinkedIn</span>
            </a>
            <a href="https://www.spechyd.ac.in/" target="_blank" rel="noopener" class="glass-card" style="aspect-ratio:1;border-radius:1rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.75rem;padding:1rem;">
              <div class="glass-corner">${Icons.arrowUpRight}</div>
              <div style="width:3rem;height:3rem;border-radius:50%;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;padding:0.375rem;overflow:hidden;">
                <img src="images/logo.png" alt="SPEC" style="width:100%;height:100%;object-fit:contain;">
              </div>
              <span style="font-size:0.875rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;">SPEC Website</span>
            </a>
          </div>
        </div>

        <!-- Contact Us Form Box -->
        <div class="reveal">
          <h2 class="section-heading" style="margin-bottom:3rem;">Contact Us</h2>
          <div class="glass-card" style="border-radius:1rem;padding:2rem 2.5rem;">
            <div class="glass-corner">${Icons.arrowUpRight}</div>
            <form id="contactForm" class="contact-form" novalidate style="display:flex;flex-direction:column;gap:1.5rem;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;">
                <div style="display:flex;flex-direction:column;gap:0.5rem;">
                  <label>
                    <span>First Name *</span>
                    <span id="firstNameError" class="form-error"></span>
                  </label>
                  <input type="text" name="firstName" placeholder="Jane">
                </div>
                <div style="display:flex;flex-direction:column;gap:0.5rem;">
                  <label>
                    <span>Last Name *</span>
                    <span id="lastNameError" class="form-error"></span>
                  </label>
                  <input type="text" name="lastName" placeholder="Doe">
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:0.5rem;">
                <label>
                  <span>Email Address *</span>
                  <span id="emailError" class="form-error"></span>
                </label>
                <input type="email" name="email" placeholder="jane@example.com">
              </div>
              <div style="display:flex;flex-direction:column;gap:0.5rem;">
                <label>
                  <span>Message *</span>
                  <span id="messageError" class="form-error"></span>
                </label>
                <textarea name="message" rows="4" placeholder="How can we help your startup journey?"></textarea>
              </div>
              <button type="submit" class="btn-primary" style="width:100%;justify-content:center;margin-top:1rem;">
                <span>Send Message</span>
                ${Icons.send}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

// Home Data Loader
async function loadHomeData() {
  // Load templates & static marquee tracks
  renderMarquee('SPEC', 'marquee1');
  renderMarquee('ECELL', 'marquee2');

  // Trigger form hooks
  initContactForm();

  try {
    const [hData, events, blogs, gallery, team] = await Promise.all([
      getSiteContent('homepage'),
      getAll('events', { orderByField: 'createdAt', orderDir: 'desc', limitCount: 10 }),
      getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc', limitCount: 4 }),
      getAll('gallery', { orderByField: 'order', limitCount: 20 }),
      getAll('team_members', { limitCount: 35 }),
    ]);

    homepageContent = hData;
    eventsList = events;
    blogsList = blogs;
    galleryList = gallery;
    teamMembers = team;

    // Apply values
    if (homepageContent?.hero) {
      const titleEl = document.getElementById('heroTitle');
      const subEl = document.getElementById('heroSubtitle');
      if (titleEl && homepageContent.hero.title) titleEl.innerHTML = homepageContent.hero.title.replace(/\n/g, '<br>');
      if (subEl && homepageContent.hero.subtitle) subEl.textContent = homepageContent.hero.subtitle;
    }

    // Render Event Banner
    renderHomeLiveBanner();

    // Render supports
    const supportGrid = document.getElementById('supportGrid');
    if (supportGrid) {
      if (homepageContent?.leadership && homepageContent.leadership.length > 0) {
        supportGrid.innerHTML = homepageContent.leadership.map(l => `
          <div class="people-card reveal">
            <img src="${l.photoUrl || 'images/support/support-1.jpg'}" alt="${l.name}" loading="lazy">
            <div class="people-card-overlay"></div>
            <div class="glass-corner">${Icons.arrowUpRight}</div>
            <div class="people-card-info">
              <span class="people-role-badge">${l.role}</span>
              <h3 class="font-display font-bold" style="font-size:1.125rem;">${l.name}</h3>
            </div>
          </div>
        `).join('');
      } else {
        supportGrid.innerHTML = `<p style="grid-column:1/-1;color:#737373;text-align:center;padding:2rem;">Data coming soon.</p>`;
      }
    }

    // Render Faculty
    const facultyGrid = document.getElementById('facultyGrid');
    if (facultyGrid) {
      if (homepageContent?.faculty && homepageContent.faculty.length > 0) {
        facultyGrid.innerHTML = homepageContent.faculty.map(f => `
          <div class="people-card reveal">
            <img src="${f.photoUrl || 'images/support/support-1.jpg'}" alt="${f.name}" loading="lazy">
            <div class="people-card-overlay"></div>
            <div class="glass-corner">${Icons.arrowUpRight}</div>
            <div class="people-card-info">
              <span class="people-role-badge">${f.role || f.title || ''}</span>
              <h3 class="font-display font-bold" style="font-size:1.125rem;">${f.name}</h3>
            </div>
          </div>
        `).join('');
      } else {
        facultyGrid.innerHTML = `<p style="grid-column:1/-1;color:#737373;text-align:center;padding:2rem;">Data coming soon.</p>`;
      }
    }

    // Render Collage
    renderHomeTeamCollage();

    // Render Events List
    const evGrid = document.getElementById('eventsGrid');
    if (evGrid) {
      if (eventsList.length > 0) {
        evGrid.innerHTML = eventsList.slice(0, 3).map(e => `
          <a href="#/events" class="event-card reveal">
            <img src="${e.bannerImage || 'images/events/event-1.jpg'}" alt="${e.title}" loading="lazy">
            <div class="event-card-overlay"></div>
            <span class="event-status-badge">${e.status}</span>
            <div class="glass-corner">${Icons.arrowUpRight}</div>
            <div class="event-card-content">
              <h3 class="font-display font-bold" style="font-size:1.5rem;">${e.title}</h3>
              <div class="event-card-cta">
                <span style="font-size:0.875rem;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;display:flex;align-items:center;gap:0.5rem;">
                  View Details ${Icons.arrowUpRight}
                </span>
              </div>
            </div>
          </a>
        `).join('');
      } else {
        evGrid.innerHTML = `<p style="grid-column:1/-1;color:#737373;text-align:center;padding:2rem;">No events scheduled at the moment.</p>`;
      }
    }

    // Render Blogs List
    const blGrid = document.getElementById('blogsGrid');
    if (blGrid) {
      if (blogsList.length > 0) {
        blGrid.innerHTML = blogsList.slice(0, 2).map(b => `
          <a href="#/blog" class="blog-card reveal">
            <div class="blog-card-image">
              <img src="${b.coverImage || 'images/gallery/gallery-1.jpg'}" alt="${b.title}" loading="lazy">
            </div>
            <div class="blog-meta">
              <span>${new Date(b.createdAt).toLocaleDateString()}</span>
              <span class="blog-meta-dot"></span>
              <span>${b.category || 'Article'}</span>
            </div>
            <h3 class="font-display font-bold" style="font-size:1.5rem;">${b.title}</h3>
          </a>
        `).join('');
      } else {
        blGrid.innerHTML = `<p style="grid-column:1/-1;color:#737373;text-align:center;padding:2rem;">No insights published yet.</p>`;
      }
    }

    // Render Gallery
    const galGrid = document.getElementById('galleryGrid');
    if (galGrid) {
      if (galleryList.length > 0) {
        galGrid.innerHTML = galleryList.map((g, i) => `
          <div class="masonry-item glass-card reveal">
            <img src="${g.imageUrl || g}" alt="Highlight photo ${i + 1}" loading="lazy">
          </div>
        `).join('');
      } else {
        galGrid.innerHTML = `<p style="grid-column:1/-1;color:#737373;text-align:center;padding:2rem;">Gallery is empty.</p>`;
      }
    }

    // Render FAQ
    const faqGrid = document.getElementById('faqList');
    if (faqGrid) {
      if (homepageContent?.faq && homepageContent.faq.length > 0) {
        faqGrid.innerHTML = homepageContent.faq.map((f, i) => `
          <div class="faq-item ${i === 0 ? 'open' : ''}">
            <button class="faq-question">
              <span>${f.question}</span>
              <div class="faq-toggle">${Icons.chevronDown}</div>
            </button>
            <div class="faq-answer">
              <div class="faq-answer-inner">${f.answer}</div>
            </div>
          </div>
        `).join('');

        // Accordion click bindings
        faqGrid.querySelectorAll('.faq-item').forEach(item => {
          item.querySelector('.faq-question').addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            faqGrid.querySelectorAll('.faq-item').forEach(el => el.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
          });
        });
      } else {
        faqGrid.innerHTML = `<p style="color:#737373;text-align:center;padding:2rem;">No FAQs available.</p>`;
      }
    }

  } catch (err) {
    console.error('Failed to load homepage database listings:', err);
  } finally {
    // Reveal handler
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
}

function renderHomeLiveBanner() {
  const container = document.getElementById('liveEventBanner');
  if (!container) return;

  const safeStatus = (st) => (st || '').toLowerCase();
  const now = new Date();
  const isNotCompleted = (e) => {
    const st = safeStatus(e.status);
    if (st === 'completed') return false;
    if (e.date && new Date(e.date) < now && st !== 'live') return false;
    return true;
  };
  const liveEvent = eventsList.find(e => safeStatus(e.status) === 'live') || eventsList.find(e => isNotCompleted(e));
  const isLive = liveEvent ? safeStatus(liveEvent.status) === 'live' : false;
  if (!liveEvent) {
    container.innerHTML = `<p style="color:#737373;text-align:center;">Stay tuned for our upcoming announcements!</p>`;
    return;
  }

  container.innerHTML = `
    <a href="#/events" class="live-banner glass-card" style="display:block;padding:2rem 2.5rem;">
      ${liveEvent.bannerImage ? `
        <div style="position:absolute;inset:0;z-index:0;opacity:0.2;">
          <img src="${liveEvent.bannerImage}" alt="${liveEvent.title}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">
          <div style="position:absolute;inset:0;background:linear-gradient(to right,#000,rgba(0,0,0,0.85),rgba(0,0,0,0.7));"></div>
        </div>
      ` : ''}
      <div class="glass-corner">${Icons.arrowUpRight}</div>
      <div style="position:relative;z-index:10;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2rem;">
        <div style="max-width:40rem;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem;margin-bottom:1rem;">
            ${isLive ? `
            <span class="live-badge">
              <span class="live-dot"></span>
              Live Event Registration
            </span>
            <span style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#a3a3a3;display:flex;align-items:center;gap:0.25rem;">
              ${Icons.sparkles} Registration Open
            </span>
            ` : `
            <span class="live-badge" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);">
              Upcoming Event
            </span>
            `}
          </div>
          <h2 class="font-display font-bold" style="font-size:clamp(1.5rem,4vw,3rem);text-transform:uppercase;letter-spacing:-0.025em;margin-bottom:0.75rem;">
            ${liveEvent.title || 'Upcoming Event'}
          </h2>
          <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;margin-bottom:1rem;">
            ${liveEvent.description || 'Join us for our next flagship event.'}
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            ${liveEvent.date ? `<span class="info-chip">${Icons.calendar} ${new Date(liveEvent.date).toLocaleDateString()}</span>` : ''}
            ${liveEvent.time ? `<span class="info-chip">${Icons.clock} ${liveEvent.time}</span>` : ''}
            ${liveEvent.venue ? `<span class="info-chip">${Icons.mapPin} ${liveEvent.venue}</span>` : ''}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:1.5rem;flex-shrink:0;">
          ${isLive ? `
          <div>
            <span style="font-size:0.625rem;text-transform:uppercase;letter-spacing:0.1em;color:#a3a3a3;display:block;margin-bottom:0.5rem;text-align:right;">Registration Deadline</span>
            <div id="countdown" class="countdown"></div>
          </div>
          <span class="btn-primary">
            Register Now ${Icons.arrowUpRight}
          </span>
          ` : `
          <div style="text-align:right;background:rgba(255,255,255,0.05);padding:1rem 1.5rem;border-radius:0.75rem;border:1px solid rgba(255,255,255,0.1);">
            <h3 class="font-display" style="font-size:1.1rem;color:#fff;margin:0 0 0.25rem 0;font-weight:600;">Dates will be released soon</h3>
            <p style="color:#a3a3a3;font-size:0.8rem;margin:0;">Stay tuned for more updates</p>
          </div>
          `}
        </div>
      </div>
    </a>
  `;

  if (liveEvent.status === 'LIVE') {
    // Start ticking countdown
    const deadline = liveEvent.registrationDeadline || liveEvent.date || '2026-12-31T23:59:59';
    const target = new Date(deadline).getTime();
    const ctd = document.getElementById('countdown');
    if (ctd) {
      const clockTimer = setInterval(() => {
        const diff = Math.max(0, target - Date.now());
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        if (diff === 0) clearInterval(clockTimer);

        ctd.innerHTML = `
        <div class="countdown-unit"><span class="countdown-value">${String(days).padStart(2, '0')}</span><span class="countdown-label">Days</span></div>
        <div class="countdown-unit"><span class="countdown-value">${String(hours).padStart(2, '0')}</span><span class="countdown-label">Hrs</span></div>
        <div class="countdown-unit"><span class="countdown-value">${String(minutes).padStart(2, '0')}</span><span class="countdown-label">Min</span></div>
        <div class="countdown-unit"><span class="countdown-value">${String(seconds).padStart(2, '0')}</span><span class="countdown-label">Sec</span></div>
      `;
      }, 1000);
    }
  }
}

function renderHomeTeamCollage() {
  const desktop = document.getElementById('teamCollageDesktop');
  const mobile = document.getElementById('teamCollageMobile');
  if (!desktop || !mobile) return;

  const positions = [
    { top: '2%', left: '0%', rotate: -5, z: 5 }, { top: '0%', left: '22%', rotate: 3, z: 8 },
    { top: '5%', left: '48%', rotate: -2, z: 3 }, { top: '3%', left: '72%', rotate: 6, z: 6 },
    { top: '18%', left: '8%', rotate: 4, z: 10 }, { top: '20%', left: '35%', rotate: -7, z: 2 },
    { top: '16%', left: '60%', rotate: 2, z: 9 }, { top: '22%', left: '80%', rotate: -4, z: 4 },
    { top: '38%', left: '0%', rotate: 5, z: 7 }, { top: '35%', left: '25%', rotate: -3, z: 11 },
    { top: '40%', left: '50%', rotate: 7, z: 1 }, { top: '36%', left: '75%', rotate: -6, z: 12 },
    { top: '55%', left: '10%', rotate: -1, z: 6 }, { top: '52%', left: '38%', rotate: 4, z: 13 },
    { top: '58%', left: '62%', rotate: -5, z: 3 }, { top: '70%', left: '0%', rotate: 3, z: 8 },
    { top: '68%', left: '28%', rotate: -4, z: 5 }, { top: '72%', left: '55%', rotate: 6, z: 10 },
    { top: '65%', left: '78%', rotate: -2, z: 7 },
  ];

  const filtered = teamMembers.filter(m => m.active !== false).slice(0, 19);

  if (filtered.length === 0) {
    desktop.innerHTML = `<p style="color:#737373;text-align:center;width:100%;">Team members coming soon.</p>`;
    mobile.innerHTML = `<p style="color:#737373;text-align:center;width:100%;">Team members coming soon.</p>`;
  } else {
    desktop.innerHTML = filtered.map((m, i) => `
      <div class="team-collage-card" style="top:${positions[i]?.top || '0'};left:${positions[i]?.left || '0'};z-index:${positions[i]?.z || '0'};transform:rotate(${positions[i]?.rotate || '0'}deg);opacity:0;animation:fadeInUp 0.4s ${i * 40}ms forwards;">
        <img src="${m.photoUrl}" alt="${m.name}" loading="lazy">
      </div>
    `).join('');

    mobile.innerHTML = filtered.map(m => `
      <div class="team-collage-card bounce-card" style="position:relative;width:6rem;height:7rem;">
        <img src="${m.photoUrl}" alt="${m.name}" loading="lazy">
      </div>
    `).join('');
  }

  // Toggle visible block
  if (window.innerWidth >= 768) {
    desktop.style.display = 'block';
    mobile.style.display = 'none';
  } else {
    desktop.style.display = 'none';
    mobile.style.display = 'flex';
  }
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      firstName: form.querySelector('[name="firstName"]').value.trim(),
      lastName: form.querySelector('[name="lastName"]').value.trim(),
      email: form.querySelector('[name="email"]').value.trim(),
      message: form.querySelector('[name="message"]').value.trim(),
      status: 'NEW',
    };

    if (!data.firstName || !data.lastName || !data.email || !data.message) {
      alert('Please fill in all required fields.');
      return;
    }

    try {
      await create('contacts', data);
      alert(`Message sent successfully, thank you ${data.firstName}!`);
      form.reset();
    } catch (err) {
      console.error(err);
      alert('Failed to send contact message.');
    }
  });
}

function renderMarquee(text, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const track = Array(20).fill(`<span>${text}</span><span class="marquee-dot"></span>`).join('');
  container.innerHTML = `
    <div class="marquee">
      <div class="marquee-track">${track}</div>
    </div>
  `;
}

// ── 2. ABOUT VIEW ──────────────────────────────────────────────────
async function AboutView() {
  setTimeout(loadAboutData, 50);

  return `
    <div style="padding:9rem 2rem 6rem;position:relative;overflow:hidden;min-height:100vh;">
      <div style="position:absolute;top:25%;left:50%;transform:translateX(-50%);width:600px;height:600px;border-radius:50%;background:rgba(255,255,255,0.05);filter:blur(140px);pointer-events:none;z-index:0;"></div>

      <div style="max-width:72rem;margin:0 auto;position:relative;z-index:10;">
        <section style="text-align:center;margin-bottom:6rem;">
          <span class="reveal" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.2em;color:#a3a3a3;font-family:monospace;">Behind the Vision</span>
          <h1 class="reveal" style="font-family:'Space Grotesk',sans-serif;font-size:clamp(2.5rem,6vw,4.5rem);font-weight:700;text-transform:uppercase;letter-spacing:-0.025em;line-height:1.1;margin-top:1rem;margin-bottom:2rem;">
            Empowering the <br>
            <span style="background:linear-gradient(to right, #f1f5f9, #cbd5e1, #64748b);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Makers of Tomorrow</span>
          </h1>
          <p class="reveal" style="color:#a3a3a3;font-size:clamp(1rem,2vw,1.125rem);max-width:40rem;margin:0 auto;line-height:1.625;">
            SPEC E-Cell is a high-octane startup incubator and entrepreneurial catalyst run by students, for students. We provide the mentorship, funding pathways, and ecosystem needed to build real-world enterprises from scratch.
          </p>
        </section>

        <!-- Pillars -->
        <section style="margin-bottom:8rem;">
          <h2 class="section-heading reveal" style="text-align:center;margin-bottom:3rem;">Our Core Pillars</h2>
          <div class="grid md:grid-cols-3" style="gap:2rem;" id="pillarsGrid">
            ${Loader}
          </div>
        </section>

        <!-- Stats -->
        <section style="margin-bottom:8rem;">
          <div class="grid grid-cols-2 md:grid-cols-4" style="gap:1.5rem;" id="statsGrid">
            ${Loader}
          </div>
        </section>

        <!-- Timeline -->
        <section style="margin-bottom:6rem;">
          <h2 class="section-heading reveal" style="text-align:center;margin-bottom:4rem;">The Timeline</h2>
          <div style="position:relative;border-left:1px solid rgba(255,255,255,0.15);padding-left:2rem;display:flex;flex-direction:column;gap:3rem;max-width:48rem;margin:0 auto;" id="milestoneTimeline">
            ${Loader}
          </div>
        </section>
      </div>
    </div>
  `;
}

async function loadAboutData() {
  try {
    aboutContent = await getSiteContent('about');

    // Core pillars
    const pillars = aboutContent?.corePillars || [
      { title: "Vision & Mission", desc: "To establish a self-sustaining ecosystem that transforms students into job creators, fostering leadership and commercializing ideas." },
      { title: "Mentorship & Guidance", desc: "Connecting aspiring student founders with seasoned entrepreneurs, legal consultants, and VC partners for real-world insights." },
      { title: "Incubation Support", desc: "Providing infrastructure, resources, legal incorporation aid, and prototype development grants to promising college ventures." },
    ];
    const icons = [
      `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
      `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
    ];
    const pilGrid = document.getElementById('pillarsGrid');
    if (pilGrid) {
      pilGrid.innerHTML = pillars.map((p, idx) => `
        <div class="group relative bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 rounded-3xl p-8 h-80 flex flex-col justify-between overflow-hidden cursor-pointer shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.4),0_15px_35px_rgba(0,0,0,0.6)] hover:border-white/40 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] reveal">
          <div class="glass-corner">${Icons.arrowUpRight}</div>
          <div style="position:relative;z-index:10;">
            <div style="width:3rem;height:3rem;border-radius:0.75rem;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;margin-bottom:1.5rem;box-shadow:inset 0 1px 1px rgba(255,255,255,0.3);">
              ${icons[idx % 3]}
            </div>
            <h3 class="font-display font-bold mb-3 text-white" style="font-size:1.5rem;">${p.title}</h3>
            <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;">${p.description || p.desc}</p>
          </div>
        </div>
      `).join('');
    }

    // Stats
    const stats = aboutContent?.statistics || [
      { value: "15+", label: "Incubated Startups" },
      { value: "50+", label: "Investors & Mentors" },
      { value: "₹50L+", label: "Funding Disbursed" },
      { value: "5,000+", label: "Students Reached" },
    ];
    const statGrid = document.getElementById('statsGrid');
    if (statGrid) {
      statGrid.innerHTML = stats.map(s => `
        <div class="group relative bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 rounded-2xl p-6 text-center overflow-hidden cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_24px_rgba(0,0,0,0.4)] hover:border-white/40 hover:shadow-[0_0_25px_rgba(255,255,255,0.12)] reveal">
          <div class="glass-corner">${Icons.arrowUpRight}</div>
          <div style="position:relative;z-index:10;padding:1rem 0;">
            <span class="block text-4xl sm:text-5xl font-display font-black tracking-tight mb-2 text-transparent" style="background:linear-gradient(to bottom, #fff, #d4d4d4);-webkit-background-clip:text;background-clip:text;">
              ${s.value}
            </span>
            <span class="text-xs uppercase tracking-widest text-neutral-400 group-hover:text-neutral-200 transition-colors">
              ${s.label}
            </span>
          </div>
        </div>
      `).join('');
    }

    // Timeline
    const milestones = aboutContent?.milestones || [
      { year: "2022", title: "The Genesis", desc: "SPEC E-Cell was established with the goal of nurturing raw business concepts and fostering entrepreneurship on campus." },
      { year: "2023", title: "Cohort 1.0 & Seed Fund", desc: "Launched our first startup cohort and distributed initial prototype grants. Two student ventures achieved commercial sales." },
      { year: "2024", title: "National Recognition", desc: "Recognized as one of the fastest-growing college entrepreneurship cells, partnering with top angel network syndicates." },
    ];
    const tlGrid = document.getElementById('milestoneTimeline');
    if (tlGrid) {
      tlGrid.innerHTML = milestones.map((m, i) => `
        <div class="relative group cursor-pointer reveal" style="transition-delay:${i * 0.1}s;">
          <div class="absolute w-4 h-4 rounded-full bg-black border-2 border-white/40 group-hover:border-white group-hover:bg-white group-hover:scale-125 transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.4)]" style="left:-39px;top:0.375rem;"></div>
          <span class="inline-block text-sm font-mono text-neutral-400 mb-1 group-hover:text-white transition-colors">
            ${m.year}
          </span>
          <h3 class="text-xl font-display font-bold mb-2 group-hover:translate-x-1 transition-transform duration-300 text-white">
            ${m.title}
          </h3>
          <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;max-width:40rem;">
            ${m.description || m.desc}
          </p>
        </div>
      `).join('');
    }

  } catch (err) {
    console.error(err);
  }
}

// ── 3. EVENTS VIEW ─────────────────────────────────────────────────
async function EventsView() {
  setTimeout(loadEventsData, 50);

  return `
    <div style="padding:9rem 2rem 6rem;position:relative;min-height:100vh;">
      <div style="max-width:72rem;margin:0 auto;">
        <section style="margin-bottom:5rem;">
          <span class="reveal" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.2em;color:#a3a3a3;font-family:monospace;display:block;margin-bottom:0.5rem;">Participate &amp; Conquer</span>
          <h1 class="reveal" style="font-family:'Space Grotesk',sans-serif;font-size:clamp(3rem,8vw,5.5rem);font-weight:700;text-transform:uppercase;letter-spacing:-0.04em;line-height:1;margin-bottom:1.5rem;">All Events</h1>
          <p class="reveal" style="color:#a3a3a3;font-size:1.125rem;max-width:36rem;line-height:1.625;">
            Register for flagship hackathons, bidding arenas, and workshops to ignite your entrepreneurial journey.
          </p>
        </section>

        <!-- Events Container -->
        <section id="eventsListContainer" style="margin-bottom:8rem;">
          ${Loader}
        </section>

        <!-- Highlights -->
        <section>
          <h2 class="section-heading reveal" style="margin-bottom:4rem;">Event Highlights</h2>
          <div class="masonry-grid" id="highlightsGrid">
            ${Loader}
          </div>
        </section>
      </div>
    </div>
  `;
}

async function loadEventsData() {
  try {
    const [events, gallery] = await Promise.all([
      getAll('events', { orderByField: 'createdAt', orderDir: 'desc' }),
      getAll('gallery', { orderByField: 'order', limitCount: 15 }),
    ]);

    eventsList = events;
    renderEventsFeed();

    const hil = document.getElementById('highlightsGrid');
    if (hil && gallery.length > 0) {
      hil.innerHTML = gallery.map((g, i) => `
        <div class="masonry-item glass-card reveal">
          <img src="${g.imageUrl || g}" alt="Highlight ${i + 1}" loading="lazy">
        </div>
      `).join('');
    }
  } catch (err) {
    console.error(err);
  }
}

function renderEventsFeed() {
  const container = document.getElementById('eventsListContainer');
  if (!container) return;

  if (eventsList.length === 0) {
    container.innerHTML = `<p style="color:#737373;text-align:center;padding:4rem 0;">No events listed yet. Check back soon!</p>`;
    return;
  }

  container.innerHTML = eventsList.map((e) => {
    const safeStatus = (e.status || '').toLowerCase();
    const isLive = safeStatus === 'live';
    const statusText = isLive ? 'Live' : (safeStatus === 'upcoming' ? 'Upcoming' : 'Completed');
    const isRegistered = registeredEvents[e.id];

    const isPaid = Boolean(e.isPaid || (e.ticketPrice && parseFloat(e.ticketPrice) > 0));
    const ticketFee = isPaid ? parseFloat(e.ticketPrice) : 0;
    const upiId = e.upiId || 'spececell@upi';
    const upiName = e.upiName || 'SPEC E-CELL';
    const upiUri = isPaid
      ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${ticketFee}&cu=INR&tn=${encodeURIComponent(e.title + ' Registration')}`
      : '';
    const qrImgUrl = isPaid
      ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUri)}`
      : '';

    return `
      <div class="event-item-wrapper glass-card reveal" id="event-card-${e.id}" style="border-radius:1.5rem;overflow:hidden;margin-bottom:2.5rem;position:relative;">
        <div class="event-item-flex" style="display:flex;flex-direction:column;min-height:26rem;position:relative;">
          
          <div class="event-item-img-part" style="position:relative;flex:1;min-height:16rem;overflow:hidden;cursor:pointer;">
            <img src="${e.bannerImage || e.img || 'images/events/event-1.jpg'}" alt="${e.title}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.7s;">
            <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.4), transparent);pointer-events:none;"></div>
            
            <span class="event-status-badge ${isLive ? 'live-badge-glow' : ''}" style="position:absolute;top:1.5rem;left:1.5rem;background:#fff;color:#000;font-size:0.75rem;font-weight:700;padding:0.375rem 0.875rem;border-radius:9999px;display:flex;align-items:center;gap:0.5rem;text-transform:uppercase;">
              ${isLive ? `<span class="live-dot" style="width:0.5rem;height:0.5rem;display:inline-block;background:#10b981;border-radius:50%;"></span>` : ''}
              ${statusText} Event
            </span>
            
            <div class="glass-corner">${Icons.arrowUpRight}</div>

            <div style="position:absolute;bottom:1.5rem;left:1.5rem;right:1.5rem;z-index:10;pointer-events:none;">
              <h3 class="font-display font-bold text-white" style="font-size:clamp(1.5rem, 4vw, 2.5rem);text-transform:uppercase;letter-spacing:-0.025em;margin-bottom:0.75rem;">${e.title}</h3>
              <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
                ${e.date ? `<span class="info-chip">${Icons.calendar} ${new Date(e.date).toLocaleDateString()}</span>` : ''}
                ${e.time ? `<span class="info-chip">${Icons.clock} ${e.time}</span>` : ''}
                ${e.venue ? `<span class="info-chip">${Icons.mapPin} ${e.venue}</span>` : ''}
                ${isPaid 
                  ? `<span class="info-chip" style="background:rgba(234,179,8,0.2);color:#fde047;border-color:rgba(234,179,8,0.4);font-weight:700;">🎟️ Fee: ₹${ticketFee}</span>`
                  : `<span class="info-chip" style="background:rgba(34,197,94,0.2);color:#86efac;border-color:rgba(34,197,94,0.4);font-weight:700;">🎟️ FREE ENTRY</span>`
                }
              </div>
              <div class="click-to-register-hint" style="margin-top:1rem;font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#fff;opacity:0.8;display:inline-flex;align-items:center;gap:0.25rem;">
                ${statusText === 'Completed' ? 'View Details' : (isLive ? 'Click to open registration form' : 'Coming Soon')}
                ${Icons.arrowUpRight}
              </div>
            </div>
          </div>

          <div class="event-item-form-part" style="display:none;padding:2.5rem;background:#050505;border-top:1px solid rgba(255,255,255,0.1);z-index:10;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:1rem;">
              <h4 style="font-family:'Space Grotesk',sans-serif;font-size:1.25rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">Event Registration</h4>
              <button class="close-form-btn" style="background:none;border:1px solid rgba(255,255,255,0.2);border-radius:9999px;padding:0.25rem 1rem;color:#a3a3a3;font-size:0.75rem;text-transform:uppercase;">Close ✕</button>
            </div>

            <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;margin-bottom:1.5rem;">${e.description}</p>

            <div class="form-container-box">
              ${statusText === 'Completed' ? `
                <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:1rem;padding:1.5rem;text-align:center;">
                  <h5 style="color:#fff;font-weight:700;margin-bottom:0.25rem;">Registrations Closed</h5>
                  <p style="color:#a3a3a3;font-size:0.75rem;">This event has been completed.</p>
                </div>
              ` : (statusText === 'Upcoming' ? `
                <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:1rem;padding:1.5rem;text-align:center;">
                  <h5 style="color:#fff;font-weight:700;margin-bottom:0.25rem;">Registrations Opening Soon</h5>
                  <p style="color:#a3a3a3;font-size:0.75rem;">Stay tuned! Registrations will open when this event goes live.</p>
                </div>
              ` : (isRegistered ? `
                <div style="background:rgba(6,78,59,0.3);border:1px solid rgba(52,211,153,0.3);border-radius:1rem;padding:1.5rem;text-align:center;">
                  <span style="font-size:1.5rem;color:#34d399;display:block;margin-bottom:0.5rem;">✓</span>
                  <h5 style="color:#fff;font-weight:700;margin-bottom:0.25rem;">Registration Submitted!</h5>
                  <p style="color:#a7f3d0;font-size:0.75rem;">Your registration details have been received.</p>
                  ${e.whatsappLink ? `
                  <div style="margin-top:1rem;padding:0.75rem 1rem;background:rgba(37,211,102,0.1);border:1px solid rgba(37,211,102,0.3);border-radius:0.75rem;">
                    <p style="color:#25d366;font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:0.25rem;">💬 Join the WhatsApp Group</p>
                    <a href="${e.whatsappLink}" target="_blank" rel="noopener" style="color:#fff;font-size:0.75rem;font-weight:600;text-decoration:underline;word-break:break-all;">${e.whatsappLink}</a>
                  </div>
                  ` : ''}
                </div>
              ` : `
                <form id="regForm-${e.id}" class="event-reg-form" style="display:flex;flex-direction:column;gap:1.25rem;">
                  <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:1rem;padding:1.25rem;">
                    <h5 style="color:#fff;font-size:0.875rem;font-weight:700;margin-bottom:1rem;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:0.5rem;">
                      <span style="background:rgba(255,255,255,0.1);width:1.5rem;height:1.5rem;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:0.75rem;">1</span>
                      Attendee Information
                    </h5>
                    <div style="display:flex;flex-direction:column;gap:0.75rem;">
                      <input type="text" name="fullName" placeholder="Full Name *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                      <div style="display:grid;grid-template-columns:1fr;gap:0.75rem;@media(min-width:640px){grid-template-columns:1fr 1fr;}">
                        <input type="email" name="email" placeholder="Email Address *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                        <input type="tel" name="phone" placeholder="Phone Number *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                      </div>
                      <input type="text" name="studentId" placeholder="Student Roll No. *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
                        <select name="year" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;appearance:auto;">
                          <option value="" disabled selected style="color:#737373;">Year *</option>
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                        </select>
                        <input type="text" name="branch" placeholder="Branch (e.g. CSE, ECE) *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                      </div>
                      <input type="text" name="college" placeholder="College Name *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                    </div>
                  </div>

                  ${(e.customFields && Array.isArray(e.customFields) && e.customFields.length > 0) ? `
                  <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:1rem;padding:1.25rem;">
                    <h5 style="color:#fff;font-size:0.875rem;font-weight:700;margin-bottom:1rem;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:0.5rem;">
                      <span style="background:rgba(255,255,255,0.1);width:1.5rem;height:1.5rem;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:0.75rem;">✉</span>
                      Additional Information
                    </h5>
                    <div style="display:flex;flex-direction:column;gap:0.75rem;">
                      ${e.customFields.map((cf, ci) => {
                        const req = cf.required ? 'required' : '';
                        const star = cf.required ? ' *' : '';
                        if (cf.type === 'textarea') return `<textarea name="custom_${ci}" placeholder="${cf.label}${star}" ${req} rows="3" style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;resize:vertical;"></textarea>`;
                        if (cf.type === 'dropdown') return `<select name="custom_${ci}" ${req} style="width:100%;background:#111827;border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;"><option value="" disabled selected style="background:#0f172a;color:#737373;">${cf.label}${star}</option>${(cf.options||'').split(',').map(o => o.trim()).filter(Boolean).map(o => `<option value="${o}" style="background:#0f172a;color:#fff;">${o}</option>`).join('')}</select>`;
                        return `<input type="${cf.type || 'text'}" name="custom_${ci}" placeholder="${cf.label}${star}" ${req} style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">`;
                      }).join('')}
                    </div>
                  </div>
                  ` : ''}

                  ${isPaid ? `
                  <div style="background:rgba(234,179,8,0.05);border:1px solid rgba(234,179,8,0.25);border-radius:1rem;padding:1.5rem;">
                    <h5 style="color:#fde047;font-size:0.875rem;font-weight:700;margin-bottom:1rem;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:0.5rem;">
                      <span style="background:rgba(234,179,8,0.2);width:1.5rem;height:1.5rem;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:0.75rem;color:#fde047;">2</span>
                      UPI Payment (Ticket Fee: ₹${ticketFee})
                    </h5>
                    
                    <div style="display:flex;flex-wrap:wrap;gap:1.5rem;align-items:center;margin-bottom:1.25rem;">
                      <div style="background:#fff;padding:0.75rem;border-radius:0.75rem;display:inline-block;box-shadow:0 10px 25px rgba(0,0,0,0.5);">
                        <img src="${qrImgUrl}" alt="UPI Payment QR Code" style="width:140px;height:140px;display:block;">
                      </div>
                      <div style="flex:1;min-width:200px;">
                        <p style="color:#d4d4d4;font-size:0.75rem;margin-bottom:0.75rem;line-height:1.5;">
                          Scan QR with GPay, PhonePe, or Paytm, or click below to launch app directly:
                        </p>
                        <a href="${upiUri}" style="display:inline-flex;align-items:center;gap:0.5rem;background:#22c55e;color:#000;font-weight:700;font-size:0.75rem;padding:0.55rem 1rem;border-radius:0.5rem;text-decoration:none;margin-bottom:0.75rem;">
                          📱 Open in UPI App (₹${ticketFee})
                        </a>
                        <div style="display:flex;align-items:center;gap:0.5rem;background:rgba(255,255,255,0.05);padding:0.375rem 0.75rem;border-radius:0.5rem;border:1px solid rgba(255,255,255,0.1);">
                          <span style="font-size:0.7rem;color:#a3a3a3;">UPI ID:</span>
                          <code style="font-size:0.75rem;color:#fff;font-weight:700;flex:1;">${upiId}</code>
                          <button type="button" class="copy-upi-btn" data-upi="${upiId}" style="background:rgba(255,255,255,0.15);border:none;color:#fff;font-size:0.7rem;padding:0.25rem 0.6rem;border-radius:0.25rem;cursor:pointer;">Copy</button>
                        </div>
                      </div>
                    </div>

                    <div style="display:flex;flex-direction:column;gap:0.375rem;">
                      <label style="color:#fff;font-size:0.75rem;font-weight:600;">Transaction UTR / Reference ID *</label>
                      <input type="text" name="utrNumber" placeholder="Enter 12-digit UTR from GPay / PhonePe" required style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(234,179,8,0.4);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;font-family:monospace;letter-spacing:0.05em;">
                      <span style="font-size:0.65rem;color:#a3a3a3;">Found in transaction details after completing payment in your UPI app.</span>
                    </div>

                    <div style="display:flex;flex-direction:column;gap:0.375rem;">
                      <label style="color:#fff;font-size:0.75rem;font-weight:600;">Payment Screenshot *</label>
                      <input type="file" name="paymentScreenshot" accept="image/*" required style="width:100%;background:rgba(255,255,255,0.08);border:1px solid rgba(234,179,8,0.4);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;font-family:monospace;letter-spacing:0.05em;">
                      <span style="font-size:0.65rem;color:#a3a3a3;">Upload a clear screenshot of the successful payment showing the UTR.</span>
                    </div>
                  </div>
                  ` : ''}

                  <button type="submit" class="btn-primary" style="width:100%;justify-content:center;padding:0.75rem 1.5rem;border-radius:0.75rem;font-size:0.75rem;margin-top:0.5rem;">
                    ${isPaid ? `Submit Registration & UTR (₹${ticketFee})` : 'Complete Free Registration'}
                  </button>
                </form>
               `))}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Attach toggles and submits
  eventsList.forEach(e => {
    const card = document.getElementById(`event-card-${e.id}`);
    if (!card) return;

    const imgPart = card.querySelector('.event-item-img-part');
    const formPart = card.querySelector('.event-item-form-part');
    const closeBtn = card.querySelector('.close-form-btn');

    imgPart.addEventListener('click', () => {
      formPart.style.display = 'block';
      imgPart.querySelector('.click-to-register-hint').style.display = 'none';
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        formPart.style.display = 'none';
        imgPart.querySelector('.click-to-register-hint').style.display = 'inline-flex';
      });
    }

    const form = card.querySelector(`#regForm-${e.id}`);
    if (form) {
      const copyBtn = form.querySelector('.copy-upi-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          navigator.clipboard.writeText(copyBtn.dataset.upi);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => copyBtn.textContent = 'Copy', 2000);
        });
      }

      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fullName = form.querySelector('[name="fullName"]').value.trim();
        const email = form.querySelector('[name="email"]').value.trim();
        const phone = form.querySelector('[name="phone"]').value.trim();
        const studentId = form.querySelector('[name="studentId"]').value.trim();
        const year = form.querySelector('[name="year"]').value;
        const branch = form.querySelector('[name="branch"]').value.trim();
        const college = form.querySelector('[name="college"]').value.trim();

        const isPaidEvent = Boolean(e.isPaid || (e.ticketPrice && parseFloat(e.ticketPrice) > 0));
        const utrInput = form.querySelector('[name="utrNumber"]');
        const utrNumber = isPaidEvent && utrInput ? utrInput.value.trim() : '';

        const screenshotInput = form.querySelector('[name="paymentScreenshot"]');
        const screenshotFile = screenshotInput && isPaidEvent ? screenshotInput.files[0] : null;

        if (isPaidEvent && (!utrNumber || utrNumber.length < 6 || !screenshotFile)) {
          alert('Please enter a valid UTR and upload the payment screenshot.');
          return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';

        try {
          let screenshotUrl = null;
          if (isPaidEvent && screenshotFile) {
            submitBtn.textContent = 'Processing Screenshot...';
            try {
              screenshotUrl = await compressImage(screenshotFile);
              if (!screenshotUrl) throw new Error("Compression failed");
            } catch (err) {
              console.error('Screenshot process error:', err);
              alert('Failed to process screenshot. Please try a smaller or different image.');
              submitBtn.disabled = false;
              submitBtn.textContent = isPaidEvent ? `Submit Registration & UTR (₹${e.ticketPrice})` : 'Complete Free Registration';
              return;
            }
          }
          submitBtn.textContent = 'Verifying & Registering...';
          
          const allRegs = await getAll('registrations');
          const isDuplicate = allRegs.some(r => r.eventId === String(e.id) && (r.email === email || r.phone === phone));
          
          if (isDuplicate) {
            alert('You have already registered for this event with this email or phone number.');
            submitBtn.disabled = false;
            submitBtn.textContent = isPaidEvent ? `Submit Registration & UTR (₹${e.ticketPrice})` : 'Complete Free Registration';
            return;
          }

          const confCode = 'REG-' + Math.random().toString(36).substr(2, 6).toUpperCase();
          await create('registrations', {
            name: fullName,
            email,
            phone,
            studentId,
            year,
            branch,
            college,
            eventId: String(e.id),
            eventTitle: e.title,
            confirmationCode: confCode,
            isPaidEvent,
            ticketPrice: isPaidEvent ? (parseFloat(e.ticketPrice) || 0) : 0,
            utrNumber: utrNumber || null,
            screenshotUrl: screenshotUrl || null,
            paymentStatus: isPaidEvent ? 'UNVERIFIED' : 'PAID',
            status: isPaidEvent ? 'PENDING' : 'APPROVED',
            ...(e.customFields && Array.isArray(e.customFields) && e.customFields.length > 0 ? {
              customResponses: Object.fromEntries(e.customFields.map((cf, ci) => {
                const inp = form.querySelector(`[name="custom_${ci}"]`);
                return [cf.label, inp ? inp.value.trim() : ''];
              }))
            } : {})
          });

          registeredEvents[e.id] = true;
          if (isPaidEvent) {
            alert(`Payment Details Received!\n\nYour registration for ${e.title} is PENDING verification by the E-Cell team.\n\nUTR: ${utrNumber}\nTracking Code: ${confCode}`);
          } else {
            alert(`Success! Successfully registered for ${e.title}. Code: ${confCode}`);
          }
          renderEventsFeed();
        } catch (err) {
          console.error(err);
          alert('Failed to register.');
          submitBtn.disabled = false;
          submitBtn.textContent = isPaidEvent ? `Submit Registration & UTR (₹${e.ticketPrice})` : 'Complete Free Registration';
        }
      });
    }
  });
}

// ── 4. TEAM VIEW ───────────────────────────────────────────────────
async function TeamView() {
  setTimeout(loadTeamData, 50);

  return `
    <div style="padding:9rem 2rem 6rem;min-height:100vh;">
      <div style="max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:4rem;@media(min-width:1024px){flex-direction:row;}">
        <div class="team-left-side" style="flex:1;">
          <span style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.2em;color:#a3a3a3;font-family:monospace;display:block;margin-bottom:0.5rem;">The Minds &amp; Makers</span>
          <h1 style="font-family:'Space Grotesk',sans-serif;font-size:clamp(3rem,6vw,4.5rem);font-weight:700;text-transform:uppercase;letter-spacing:-0.03em;line-height:1;margin-bottom:4rem;">Our Team</h1>
          
          <div id="departmentsList" style="display:flex;flex-direction:column;gap:1.5rem;">
            ${Loader}
          </div>
        </div>

        <div class="team-right-side-viewer" style="flex:1;position:relative;display:none;">
          <div style="position:sticky;top:7.5rem;height:calc(100vh - 15rem);border:1px solid rgba(255,255,255,0.1);border-radius:1.5rem;overflow:hidden;background:#050505;">
            <div id="desktopMemberGrid" style="position:absolute;inset:0;overflow:hidden;"></div>
            <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.7), transparent);pointer-events:none;"></div>
            <div style="position:absolute;bottom:2rem;left:2rem;z-index:10;pointer-events:none;">
              <h3 id="deptTitleOverlay" class="font-display font-bold text-white" style="font-size:1.75rem;text-transform:uppercase;letter-spacing:-0.025em;margin-bottom:0.25rem;">Core Team</h3>
              <p id="deptCountOverlay" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#d4d4d4;">0 Members</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function loadTeamData() {
  try {
    const res = await getAll('team_members');
    teamMembers = res;
    renderTeamGrid();
  } catch (err) {
    console.error(err);
  }
}

function renderTeamGrid() {
  const listContainer = document.getElementById('departmentsList');
  const desktopGrid = document.getElementById('desktopMemberGrid');
  const deptTitle = document.getElementById('deptTitleOverlay');
  const deptCount = document.getElementById('deptCountOverlay');

  if (!listContainer) return;

  const activeMembers = teamMembers.filter(m => m.active !== false);
  const deptMap = {};
  activeMembers.forEach(m => {
    const dept = m.department || 'Core';
    if (!deptMap[dept]) deptMap[dept] = [];
    deptMap[dept].push({ name: m.name, role: m.position || 'Member', img: m.photoUrl });
  });

  const depts = Object.keys(deptMap).map(name => ({
    name, role: name, count: deptMap[name].length, members: deptMap[name]
  }));

  if (depts.length === 0) {
    listContainer.innerHTML = `<p style="color:#737373;">No active team members.</p>`;
    return;
  }

  listContainer.innerHTML = depts.map((team, idx) => {
    const isHovered = hoveredIndex === idx;
    const activeClass = isHovered ? 'opacity-100' : 'opacity-40';
    return `
      <div class="team-dept-row group ${activeClass}" data-idx="${idx}" style="cursor:pointer;padding-bottom:1.5rem;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;gap:1.5rem;transition:opacity 0.3s;">
        <span style="font-family:monospace;font-size:0.875rem;color:#737373;width:2rem;margin-top:0.375rem;">${(idx + 1).toString().padStart(2, '0')}</span>
        <div style="flex:1;">
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <h2 class="font-display font-bold text-white dept-hover-translate" style="font-size:clamp(1.25rem, 3vw, 1.75rem);transition:transform 0.5s;">${team.name}</h2>
            <span class="text-xs font-mono text-neutral-500" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:9999px;padding:0.125rem 0.625rem;">×${team.count}</span>
          </div>
          <span class="text-xs uppercase tracking-widest text-neutral-400" style="display:block;margin-top:0.5rem;">${team.role}</span>
          
          <div class="mobile-inline-grid" style="height:${isHovered ? '16rem' : '0'};opacity:${isHovered ? '1' : '0'};overflow:hidden;border-radius:0.75rem;margin-top:${isHovered ? '1.5rem' : '0'};transition:all 0.5s;">
            <div class="grid grid-cols-2" style="height:100%;gap:0.25rem;">
              ${team.members.map(m => `<img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Update right desktop container
  const cur = depts[hoveredIndex] || depts[0];
  if (cur && desktopGrid) {
    if (deptTitle) deptTitle.textContent = cur.name;
    if (deptCount) deptCount.textContent = `${cur.count} Members`;

    desktopGrid.innerHTML = `
      <div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(2, 1fr);gap:0.25rem;">
        ${cur.members.map(m => `<img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`).join('')}
      </div>
    `;
  }

  // Bind side row hover actions
  listContainer.querySelectorAll('.team-dept-row').forEach(row => {
    row.addEventListener('mouseenter', () => {
      hoveredIndex = parseInt(row.dataset.idx);
      renderTeamGrid();
    });
    row.addEventListener('click', () => {
      hoveredIndex = parseInt(row.dataset.idx);
      renderTeamGrid();
    });
  });

  // Toggle responsive grid
  const viewer = document.querySelector('.team-right-side-viewer');
  if (viewer) {
    viewer.style.display = window.innerWidth >= 1024 ? 'block' : 'none';
  }
}
let hoveredIndex = 0;

// ── 5. BLOG VIEW ───────────────────────────────────────────────────
async function BlogView() {
  setTimeout(loadBlogData, 50);

  return `
    <div style="padding:9rem 2rem 6rem;min-height:100vh;">
      <div style="max-width:72rem;margin:0 auto;">
        <section style="margin-bottom:5rem;">
          <span class="reveal" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.2em;color:#a3a3a3;font-family:monospace;display:block;margin-bottom:0.5rem;">Knowledge &amp; Insights</span>
          <h1 class="reveal" style="font-family:'Space Grotesk',sans-serif;font-size:clamp(3rem,8vw,5.5rem);font-weight:700;text-transform:uppercase;letter-spacing:-0.04em;line-height:1;margin-bottom:1.5rem;">Latest Insights</h1>
          <p class="reveal" style="color:#a3a3a3;font-size:1.125rem;max-width:36rem;line-height:1.625;">
            Articles, event recaps, and entrepreneurial guides curated by SPEC E-CELL.
          </p>
        </section>

        <!-- Blog Feed -->
        <section id="blogListContainer" style="margin-bottom:6rem;">
          ${Loader}
        </section>
      </div>
    </div>
  `;
}

async function loadBlogData() {
  try {
    const res = await getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' });
    blogsList = res;
    renderBlogsFeed();
  } catch (err) {
    console.error(err);
  }
}

function renderBlogsFeed() {
  const container = document.getElementById('blogListContainer');
  if (!container) return;

  if (blogsList.length === 0) {
    container.innerHTML = `<p style="color:#737373;text-align:center;padding:4rem 0;">No articles published yet.</p>`;
    return;
  }

  container.innerHTML = blogsList.map((post) => {
    const isExpanded = expandedId === post.id;

    return `
      <div class="blog-item-card glass-card reveal ${isExpanded ? 'expanded' : ''}" id="blog-card-${post.id}" style="border-radius:1.5rem;overflow:hidden;margin-bottom:2rem;position:relative;cursor:pointer;">
        <div style="display:flex;flex-direction:column;min-height:${isExpanded ? '30rem' : '16rem'};@media(min-width:768px){flex-direction:row;}">
          
          <div class="blog-img-part" style="position:relative;flex:1;min-height:14rem;overflow:hidden;">
            <img src="${post.coverImage || 'images/gallery/gallery-1.jpg'}" alt="${post.title}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.7s;">
            <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.3), transparent);pointer-events:none;"></div>
            
            <span style="position:absolute;top:1rem;left:1rem;background:#fff;color:#000;font-size:0.6875rem;font-weight:700;padding:0.25rem 0.75rem;border-radius:9999px;text-transform:uppercase;z-index:10;">
              ${post.category || 'Article'}
            </span>
            
            <div class="glass-corner">${Icons.arrowUpRight}</div>

            <div class="collapsed-title-overlay" style="position:absolute;bottom:1.5rem;left:1.5rem;right:1.5rem;z-index:10;pointer-events:none;display:${isExpanded ? 'none' : 'block'};">
              <h3 class="font-display font-bold text-white" style="font-size:clamp(1.25rem, 3vw, 1.75rem);line-height:1.2;margin-bottom:0.5rem;">${post.title}</h3>
              <div style="display:flex;align-items:center;gap:0.75rem;font-size:0.75rem;color:#d4d4d4;">
                <span style="display:flex;align-items:center;gap:0.25rem;">${Icons.calendar} ${new Date(post.publishDate || post.createdAt).toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'})}</span>
                <span style="width:4px;height:4px;border-radius:50%;background:#d4d4d4;"></span>
                <span style="display:flex;align-items:center;gap:0.25rem;">${Icons.clock} ${post.readTime || '5 min read'}</span>
              </div>
            </div>
          </div>

          <div class="blog-body-part" style="display:${isExpanded ? 'flex' : 'none'};flex:1;flex-direction:column;justify-content:space-between;padding:2rem;background:#050505;z-index:10;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:1rem;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:1.5rem;font-size:0.75rem;color:#a3a3a3;">
                <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
                  <span style="display:flex;align-items:center;gap:0.25rem;">${Icons.calendar} ${new Date(post.publishDate || post.createdAt).toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'})}</span>
                  <span>🧑 ${post.authorName || 'E-Cell Team'}</span>
                  <span>${Icons.clock} ${post.readTime || '5 min read'}</span>
                </div>
                <button class="close-article-btn" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:600;text-transform:uppercase;">Close ✕</button>
              </div>

              <h2 class="font-display font-bold text-white" style="font-size:1.75rem;line-height:1.3;margin-bottom:1.5rem;">${post.title}</h2>
              <div style="color:#cbd5e1;font-size:0.875rem;line-height:1.625;max-height:22rem;overflow-y:auto;padding-right:0.5rem;margin-bottom:1.5rem;">
                <p>${post.content || ''}</p>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:1rem;border-top:1px solid rgba(255,255,255,0.1);font-size:0.75rem;color:#737373;">
              <span style="font-family:monospace;text-transform:uppercase;letter-spacing:0.05em;color:#fff;">🔖 ${post.category || 'Article'}</span>
              <div style="display:flex;align-items:center;gap:0.75rem;">
                <button class="share-article-btn" data-id="${post.id}" style="background:rgba(96,165,250,0.12);border:1px solid rgba(96,165,250,0.35);border-radius:9999px;color:#60a5fa;font-size:0.7rem;font-weight:600;padding:0.35rem 0.9rem;cursor:pointer;text-transform:uppercase;letter-spacing:0.05em;">🔗 Share</button>
                <button class="close-article-btn-footer" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:600;text-transform:uppercase;">Close Article ↑</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Attach binds
  blogsList.forEach(post => {
    const card = document.getElementById(`blog-card-${post.id}`);
    if (!card) return;

    const imgPart = card.querySelector('.blog-img-part');
    const bodyPart = card.querySelector('.blog-body-part');
    const closeBtns = card.querySelectorAll('.close-article-btn, .close-article-btn-footer');

    imgPart.addEventListener('click', () => {
      expandedId = post.id;
      renderBlogsFeed();
    });

    closeBtns.forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        expandedId = null;
        renderBlogsFeed();
      });
    });

    // Share button — copies direct blog URL
    const shareBtn = card.querySelector('.share-article-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        const blogUrl = `${location.origin}${location.pathname}#/blogs?id=${post.id}`;
        try {
          await navigator.clipboard.writeText(blogUrl);
          shareBtn.textContent = '✅ Link Copied!';
        } catch {
          const tmp = document.createElement('textarea');
          tmp.value = blogUrl;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
          shareBtn.textContent = '✅ Link Copied!';
        }
        setTimeout(() => { shareBtn.textContent = '🔗 Share'; }, 3000);
      });
    }
  });
}
let expandedId = null;

// ── Exports ────────────────────────────────────────────────────────
export { HomeView, AboutView, EventsView, TeamView, BlogView };
