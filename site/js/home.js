/* ======================================================================
   Homepage Logic — Countdown, Contact Form, FAQ, Data Loading
   ====================================================================== */

import { Icons, renderMarquee, showToast } from './app.js';
import { getAll, getSiteContent, create } from './firebase-config.js';

// ── Countdown Timer ────────────────────────────────────────────────

function startCountdown(deadlineStr) {
  const container = document.getElementById('countdown');
  if (!container) return;

  const target = new Date(deadlineStr).getTime();

  function update() {
    const now = Date.now();
    const diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    const units = [
      { value: days, label: 'Days' },
      { value: hours, label: 'Hrs' },
      { value: minutes, label: 'Min' },
      { value: seconds, label: 'Sec' },
    ];

    container.innerHTML = units.map(u => `
      <div class="countdown-unit">
        <span class="countdown-value">${String(u.value).padStart(2, '0')}</span>
        <span class="countdown-label">${u.label}</span>
      </div>
    `).join('');
  }

  update();
  setInterval(update, 1000);
}

// ── FAQ Accordion ──────────────────────────────────────────────────

function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item, idx) => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;

    // Open first FAQ by default
    if (idx === 0) item.classList.add('open');

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      faqItems.forEach(f => f.classList.remove('open'));
      // Toggle current
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ── Contact Form ───────────────────────────────────────────────────

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const touched = {};
  const errors = {};

  function validateField(name, value) {
    if (name === 'firstName') {
      if (!value.trim()) return 'First name is required';
      if (value.trim().length < 2) return 'At least 2 characters';
    }
    if (name === 'lastName') {
      if (!value.trim()) return 'Last name is required';
    }
    if (name === 'email') {
      if (!value.trim()) return 'Email is required';
      if (!/\S+@\S+\.\S+/.test(value)) return 'Invalid email';
    }
    if (name === 'message') {
      if (!value.trim()) return 'Message is required';
      if (value.trim().length < 10) return 'At least 10 characters';
    }
    return '';
  }

  function showFieldError(name, error) {
    const errorSpan = document.getElementById(`${name}Error`);
    if (errorSpan) {
      errorSpan.innerHTML = error ? `${Icons.alertCircle} ${error}` : '';
    }
    const input = form.querySelector(`[name="${name}"]`);
    if (input) {
      input.classList.toggle('error', !!error);
    }
  }

  // Blur validation
  form.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('blur', () => {
      const name = input.getAttribute('name');
      touched[name] = true;
      const error = validateField(name, input.value);
      errors[name] = error;
      showFieldError(name, error);
    });

    input.addEventListener('input', () => {
      const name = input.getAttribute('name');
      if (touched[name]) {
        const error = validateField(name, input.value);
        errors[name] = error;
        showFieldError(name, error);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fields = ['firstName', 'lastName', 'email', 'message'];
    let hasErrors = false;

    fields.forEach(name => {
      touched[name] = true;
      const input = form.querySelector(`[name="${name}"]`);
      const error = validateField(name, input.value);
      errors[name] = error;
      showFieldError(name, error);
      if (error) hasErrors = true;
    });

    if (hasErrors) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Sending...</span>';

    try {
      const data = {
        firstName: form.querySelector('[name="firstName"]').value.trim(),
        lastName: form.querySelector('[name="lastName"]').value.trim(),
        email: form.querySelector('[name="email"]').value.trim(),
        message: form.querySelector('[name="message"]').value.trim(),
        status: 'NEW',
      };

      await create('contacts', data);
      showToast(`Thank you, ${data.firstName}! Your message has been sent successfully.`);
      form.reset();
      Object.keys(touched).forEach(k => { touched[k] = false; });
    } catch (err) {
      console.error('Contact form error:', err);
      showToast('Failed to send message. Please try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<span>Send Message</span> ${Icons.send}`;
    }
  });
}

// ── Load Dynamic Data from Firebase ────────────────────────────────

async function loadHomePageData() {
  try {
    // Fetch all data in parallel
    const [homepageData, events, blogs, gallery, teamMembers] = await Promise.all([
      getSiteContent('homepage'),
      getAll('events', { orderByField: 'createdAt', orderDir: 'desc', limitCount: 10 }),
      getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc', limitCount: 4 }),
      getAll('gallery', { orderByField: 'order', limitCount: 20 }),
      getAll('team_members', { limitCount: 30 }),
    ]);

    // Render live event banner
    if (events.length > 0) {
      renderLiveEventBanner(events);
    }

    // Render support/leadership
    if (homepageData?.leadership?.length) {
      renderPeopleSection('supportGrid', homepageData.leadership, 'photoUrl');
    }

    // Render faculty advisors
    if (homepageData?.faculty?.length) {
      renderPeopleSection('facultyGrid', homepageData.faculty, 'photoUrl');
    }

    // Render team collage
    if (teamMembers.length > 0) {
      renderTeamCollage(teamMembers.filter(m => m.active !== false));
    }

    // Render events section
    if (events.length > 0) {
      renderEventsSection(events.slice(0, 3));
    }

    // Render blogs section
    if (blogs.length > 0) {
      renderBlogsSection(blogs.filter(b => b.status === 'PUBLISHED').slice(0, 2));
    }

    // Render gallery
    if (gallery.length > 0) {
      renderGallerySection(gallery);
    }

    // Render FAQ from homepage data
    if (homepageData?.faq?.length) {
      renderFAQSection(homepageData.faq);
    }

    // Update hero content
    if (homepageData?.hero) {
      const titleEl = document.getElementById('heroTitle');
      const subtitleEl = document.getElementById('heroSubtitle');
      if (titleEl && homepageData.hero.title) titleEl.textContent = homepageData.hero.title;
      if (subtitleEl && homepageData.hero.subtitle) subtitleEl.textContent = homepageData.hero.subtitle;
    }

  } catch (err) {
    console.log('Using static fallback data. Firebase may not be configured yet.', err);
  }
}

// ── Render Helpers ─────────────────────────────────────────────────

function renderLiveEventBanner(events) {
  const liveEvent = events.find(e => e.status === 'LIVE') || events[0];
  if (!liveEvent) return;

  const container = document.getElementById('liveEventBanner');
  if (!container) return;

  const bannerImg = liveEvent.bannerImage || '';
  const deadline = liveEvent.registrationDeadline || liveEvent.date || '2026-12-31T23:59:59';

  container.innerHTML = `
    <a href="events.html" class="live-banner glass-card" style="display:block;padding:2rem 2.5rem;">
      ${bannerImg ? `
        <div style="position:absolute;inset:0;z-index:0;opacity:0.2;">
          <img src="${bannerImg}" alt="${liveEvent.title}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">
          <div style="position:absolute;inset:0;background:linear-gradient(to right,#000,rgba(0,0,0,0.85),rgba(0,0,0,0.7));"></div>
        </div>
      ` : ''}
      <div class="glass-corner">${Icons.arrowUpRight}</div>
      <div style="position:relative;z-index:10;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2rem;">
        <div style="max-width:40rem;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem;margin-bottom:1rem;">
            <span class="live-badge">
              <span class="live-dot"></span>
              Live Event Registration
            </span>
            <span style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#a3a3a3;display:flex;align-items:center;gap:0.25rem;">
              ${Icons.sparkles} Registration Open
            </span>
          </div>
          <h2 class="font-display font-bold" style="font-size:clamp(1.5rem,4vw,3rem);text-transform:uppercase;letter-spacing:-0.025em;margin-bottom:0.75rem;">
            ${liveEvent.title || 'Upcoming Event'}
          </h2>
          <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;margin-bottom:1rem;">
            ${liveEvent.description || 'Join us for our next flagship event.'}
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            ${liveEvent.date ? `<span class="info-chip">${Icons.calendar} ${new Date(liveEvent.date).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'})}</span>` : ''}
            ${liveEvent.time ? `<span class="info-chip">${Icons.clock} ${liveEvent.time}</span>` : ''}
            ${liveEvent.venue ? `<span class="info-chip">${Icons.mapPin} ${liveEvent.venue}</span>` : ''}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:1.5rem;flex-shrink:0;">
          <div>
            <span style="font-size:0.625rem;text-transform:uppercase;letter-spacing:0.1em;color:#a3a3a3;display:block;margin-bottom:0.5rem;text-align:right;">Registration Deadline</span>
            <div id="countdown" class="countdown"></div>
          </div>
          <span class="btn-primary">
            <span>Register Now</span>
            ${Icons.arrowUpRight}
          </span>
        </div>
      </div>
    </a>
  `;

  startCountdown(deadline);
}

function renderPeopleSection(containerId, people, imgKey) {
  const grid = document.getElementById(containerId);
  if (!grid || !people.length) return;

  grid.innerHTML = people.map(p => `
    <div class="people-card">
      <img src="${p[imgKey] || p.image || p.img || 'images/support/support-1.jpg'}" alt="${p.name}" loading="lazy">
      <div class="people-card-overlay"></div>
      <div class="glass-corner">${Icons.arrowUpRight}</div>
      <div class="people-card-info">
        <span class="people-role-badge">${p.role || p.title || ''}</span>
        <h3 class="font-display font-bold" style="font-size:1.125rem;color:#fff;">${p.name}</h3>
      </div>
    </div>
  `).join('');
}

function renderTeamCollage(members) {
  const desktopEl = document.getElementById('teamCollageDesktop');
  const mobileEl = document.getElementById('teamCollageMobile');
  if (!desktopEl || !mobileEl) return;

  const positions = [
    { top:'2%',left:'0%',rotate:-5,z:5 },{ top:'0%',left:'22%',rotate:3,z:8 },
    { top:'5%',left:'48%',rotate:-2,z:3 },{ top:'3%',left:'72%',rotate:6,z:6 },
    { top:'18%',left:'8%',rotate:4,z:10 },{ top:'20%',left:'35%',rotate:-7,z:2 },
    { top:'16%',left:'60%',rotate:2,z:9 },{ top:'22%',left:'80%',rotate:-4,z:4 },
    { top:'38%',left:'0%',rotate:5,z:7 },{ top:'35%',left:'25%',rotate:-3,z:11 },
    { top:'40%',left:'50%',rotate:7,z:1 },{ top:'36%',left:'75%',rotate:-6,z:12 },
    { top:'55%',left:'10%',rotate:-1,z:6 },{ top:'52%',left:'38%',rotate:4,z:13 },
    { top:'58%',left:'62%',rotate:-5,z:3 },{ top:'70%',left:'0%',rotate:3,z:8 },
    { top:'68%',left:'28%',rotate:-4,z:5 },{ top:'72%',left:'55%',rotate:6,z:10 },
    { top:'65%',left:'78%',rotate:-2,z:7 },
  ];

  const imgs = members.slice(0, 19);

  // Desktop
  desktopEl.innerHTML = imgs.map((m, i) => {
    const pos = positions[i] || positions[0];
    return `<div class="team-collage-card" style="top:${pos.top};left:${pos.left};z-index:${pos.z};transform:rotate(${pos.rotate}deg);animation:fadeInUp 0.4s ${i*50}ms forwards;opacity:0;">
      <img src="${m.photoUrl || m.image || ''}" alt="${m.name || `Team member ${i+1}`}" loading="lazy">
    </div>`;
  }).join('');

  // Mobile
  mobileEl.innerHTML = imgs.map((m, i) => `
    <div class="team-collage-card bounce-card" style="position:relative;width:6rem;height:7rem;">
      <img src="${m.photoUrl || m.image || ''}" alt="${m.name || `Team member ${i+1}`}" loading="lazy">
    </div>
  `).join('');
}

function renderEventsSection(events) {
  const grid = document.getElementById('eventsGrid');
  if (!grid || !events.length) return;

  grid.innerHTML = events.map(e => {
    const status = e.status === 'LIVE' ? 'Live' : e.status === 'UPCOMING' ? 'Upcoming' : 'Completed';
    return `
      <a href="events.html" class="event-card">
        <img src="${e.bannerImage || 'images/events/event-1.jpg'}" alt="${e.title}" loading="lazy">
        <div class="event-card-overlay"></div>
        <span class="event-status-badge">${status}</span>
        <div class="glass-corner">${Icons.arrowUpRight}</div>
        <div class="event-card-content">
          <h3 class="font-display font-bold" style="font-size:1.5rem;">${e.title}</h3>
          <div class="event-card-cta">
            <span style="font-size:0.875rem;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;display:flex;align-items:center;gap:0.5rem;color:rgba(255,255,255,0.8);">
              View Details ${Icons.arrowUpRight}
            </span>
          </div>
        </div>
      </a>
    `;
  }).join('');
}

function renderBlogsSection(blogs) {
  const grid = document.getElementById('blogsGrid');
  if (!grid || !blogs.length) return;

  grid.innerHTML = blogs.map(b => `
    <a href="blog.html" class="blog-card">
      <div class="blog-card-image">
        <img src="${b.coverImage || 'images/gallery/gallery-1.jpg'}" alt="${b.title}" loading="lazy">
      </div>
      <div class="blog-meta">
        <span>${b.publishedAt ? new Date(b.publishedAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : ''}</span>
        <span class="blog-meta-dot"></span>
        <span>${b.category || 'Article'}</span>
      </div>
      <h3 class="font-display font-bold" style="font-size:1.5rem;transition:color 0.3s;">${b.title}</h3>
    </a>
  `).join('');
}

function renderGallerySection(gallery) {
  const grid = document.getElementById('galleryGrid');
  if (!grid || !gallery.length) return;

  grid.innerHTML = gallery.map((g, i) => `
    <div class="masonry-item glass-card">
      <img src="${g.imageUrl || g}" alt="Gallery photo ${i+1}" loading="lazy">
    </div>
  `).join('');
}

function renderFAQSection(faqs) {
  const container = document.getElementById('faqList');
  if (!container || !faqs.length) return;

  container.innerHTML = faqs.map((faq, i) => `
    <div class="faq-item${i === 0 ? ' open' : ''}">
      <button class="faq-question">
        <span>${faq.question}</span>
        <div class="faq-toggle">${Icons.chevronDown}</div>
      </button>
      <div class="faq-answer">
        <div class="faq-answer-inner">${faq.answer}</div>
      </div>
    </div>
  `).join('');

  initFAQ();
}

// ── Initialize ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Init marquees
  renderMarquee('SPEC', 'marquee1');
  renderMarquee('ECELL', 'marquee2');

  // Init FAQ (static fallback)
  initFAQ();

  // Init contact form
  initContactForm();

  // Load data from Firebase
  loadHomePageData();
});
