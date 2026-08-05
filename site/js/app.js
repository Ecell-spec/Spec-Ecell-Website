/* ======================================================================
   SPEC E-CELL Public Site — Consolidated Hydration Logic
   ====================================================================== */

import { getAll, getSiteContent, create } from './firebase-config.js';

// SVG Icon set
const Icons = {
  arrowUpRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`,
  chevronDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
  calendar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  mapPin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  sparkles: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`
};

// Global states cache
let eventsList = [];
let teamMembers = [];
let registeredEvents = {};
let hoveredDeptIndex = 0;

// Render marquees
function renderMarquee(text, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const track = Array(25).fill(`<span>${text}</span><span class="marquee-dot"></span>`).join('');
  container.innerHTML = `<div class="marquee"><div class="marquee-track">${track}</div></div>`;
}

// Global Toast
function showToast(message) {
  const toast = document.getElementById('globalToast');
  if (!toast) return;
  toast.innerHTML = `<span>${message}</span>`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 5000);
}

// Countdowns
function startDeadlineCountdown(element, deadlineStr) {
  const target = new Date(deadlineStr).getTime();
  function update() {
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    element.innerHTML = `
      <div class="countdown-unit"><span class="countdown-value">${String(days).padStart(2,'0')}</span><span class="countdown-label">Days</span></div>
      <div class="countdown-unit"><span class="countdown-value">${String(hours).padStart(2,'0')}</span><span class="countdown-label">Hrs</span></div>
      <div class="countdown-unit"><span class="countdown-value">${String(minutes).padStart(2,'0')}</span><span class="countdown-label">Min</span></div>
      <div class="countdown-unit"><span class="countdown-value">${String(seconds).padStart(2,'0')}</span><span class="countdown-label">Sec</span></div>
    `;
  }
  update();
  setInterval(update, 1000);
}

// ── Hydrate Homepage Data ──────────────────────────────────────────

async function hydratePage() {
  try {
    const [homepageContent, aboutContent, events, blogs, gallery, team] = await Promise.all([
      getSiteContent('homepage'),
      getSiteContent('about'),
      getAll('events', { orderByField: 'createdAt', orderDir: 'desc' }),
      getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' }),
      getAll('gallery', { orderByField: 'order' }),
      getAll('team_members')
    ]);

    eventsList = events;
    teamMembers = team;

    // 1. Hero copy
    if (homepageContent?.hero) {
      const hTitle = document.getElementById('heroTitle');
      const hSubtitle = document.getElementById('heroSubtitle');
      if (hTitle && homepageContent.hero.title) hTitle.innerHTML = homepageContent.hero.title.replace(/\n/g, '<br>');
      if (hSubtitle && homepageContent.hero.subtitle) hSubtitle.textContent = homepageContent.hero.subtitle;
    }

    // 2. Live event banner
    const liveEvent = eventsList.find(e => e.status === 'LIVE') || eventsList[0];
    const liveBannerBox = document.getElementById('liveEventBanner');
    if (liveBannerBox && liveEvent) {
      liveBannerBox.innerHTML = `
        <a href="#events" class="live-banner glass-card" style="display:block;padding:2rem 2.5rem;">
          ${liveEvent.bannerImage ? `<div style="position:absolute;inset:0;opacity:0.2;"><img src="${liveEvent.bannerImage}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);"><div style="position:absolute;inset:0;background:linear-gradient(to right,#000,rgba(0,0,0,0.85),rgba(0,0,0,0.7));"></div></div>` : ''}
          <div class="glass-corner">${Icons.arrowUpRight}</div>
          <div style="position:relative;z-index:10;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:2rem;">
            <div style="max-width:40rem;">
              <span class="live-badge" style="margin-bottom:1rem;"><span class="live-dot"></span>Live Event Registration</span>
              <h2 class="font-display font-bold" style="font-size:clamp(1.5rem,4vw,3rem);text-transform:uppercase;margin-bottom:0.75rem;">${liveEvent.title}</h2>
              <p style="color:#a3a3a3;font-size:0.875rem;margin-bottom:1rem;">${liveEvent.description}</p>
              <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
                <span class="info-chip">${Icons.calendar} ${new Date(liveEvent.date).toLocaleDateString()}</span>
                <span class="info-chip">${Icons.clock} ${liveEvent.time}</span>
                <span class="info-chip">${Icons.mapPin} ${liveEvent.venue}</span>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:1.5rem;">
              <div><span style="font-size:0.625rem;color:#a3a3a3;display:block;margin-bottom:0.5rem;text-align:right;">Registration Deadline</span><div id="heroCountdown" class="countdown"></div></div>
              <span class="btn-primary">Register Now ${Icons.arrowUpRight}</span>
            </div>
          </div>
        </a>
      `;
      startDeadlineCountdown(document.getElementById('heroCountdown'), liveEvent.registrationDeadline || liveEvent.date);
    }

    // 3. Pillars
    const pillarsGrid = document.getElementById('pillarsGrid');
    const pillars = aboutContent?.corePillars || [
      { title: "Vision & Mission", desc: "To establish a self-sustaining ecosystem that transforms students into job creators, fostering leadership and commercializing ideas." },
      { title: "Mentorship & Guidance", desc: "Connecting aspiring student founders with seasoned entrepreneurs, legal consultants, and VC partners for real-world insights." },
      { title: "Incubation Support", desc: "Providing infrastructure, resources, legal incorporation aid, and prototype development grants to promising college ventures." },
      { title: "Ecosystem Builder", desc: "Forging partnerships with accelerators, technology partners, and active angel investors to fund student startup ideas." },
    ];
    if (pillarsGrid) {
      pillarsGrid.innerHTML = pillars.map(p => `
        <div class="about-card glass-card reveal">
          <div class="glass-corner">${Icons.arrowUpRight}</div>
          <h3 class="font-display font-bold" style="font-size:1.5rem;margin-bottom:0.75rem;">${p.title}</h3>
          <p class="card-desc" style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;">${p.description || p.desc}</p>
        </div>
      `).join('');
    }

    // 4. Stats
    const statsGrid = document.getElementById('statsGrid');
    const stats = aboutContent?.statistics || [
      { value: "15+", label: "Incubated Startups" },
      { value: "50+", label: "Investors & Mentors" },
      { value: "₹50L+", label: "Funding Disbursed" },
      { value: "5,000+", label: "Students Reached" },
    ];
    if (statsGrid) {
      statsGrid.innerHTML = stats.map(s => `
        <div class="group relative bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent border border-white/20 rounded-2xl p-6 text-center reveal" style="padding:1.5rem;">
          <span class="block text-4xl sm:text-5xl font-display font-black mb-2 text-transparent" style="background:linear-gradient(to bottom, #fff, #a3a3a3);-webkit-background-clip:text;background-clip:text;">${s.value}</span>
          <span class="text-xs uppercase tracking-widest text-neutral-400">${s.label}</span>
        </div>
      `).join('');
    }

    // 5. Timeline Journey
    const timeline = document.getElementById('milestoneTimeline');
    const milestones = aboutContent?.milestones || [
      { year: "2022", title: "The Genesis", desc: "SPEC E-Cell was established with the goal of nurturing raw business concepts and fostering entrepreneurship on campus." },
      { year: "2023", title: "Cohort 1.0 & Seed Fund", desc: "Launched our first startup cohort and distributed initial prototype grants. Two student ventures achieved commercial sales." },
      { year: "2024", title: "National Recognition", desc: "Recognized as one of the fastest-growing college entrepreneurship cells, partnering with top angel network syndicates." }
    ];
    if (timeline) {
      timeline.innerHTML = milestones.map((m, idx) => `
        <div class="relative group cursor-pointer reveal" style="transition-delay:${idx*0.1}s;">
          <div class="absolute w-4 h-4 rounded-full bg-black border-2 border-white/40 group-hover:border-white transition-all duration-300" style="left:-39px;top:0.375rem;"></div>
          <span class="inline-block text-sm font-mono text-neutral-400 mb-1">${m.year}</span>
          <h3 class="text-xl font-display font-bold mb-2 text-white">${m.title}</h3>
          <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;max-width:40rem;">${m.description || m.desc}</p>
        </div>
      `).join('');
    }

    // 6. Leadership support
    const supportGrid = document.getElementById('supportGrid');
    if (supportGrid && homepageContent?.leadership) {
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
    }

    // 7. Faculty Mentors
    const facultyGrid = document.getElementById('facultyGrid');
    if (facultyGrid && homepageContent?.faculty) {
      facultyGrid.innerHTML = homepageContent.faculty.map(f => `
        <div class="people-card reveal">
          <img src="${f.photoUrl || 'images/support/faculty-1.jpg'}" alt="${f.name}" loading="lazy">
          <div class="people-card-overlay"></div>
          <div class="glass-corner">${Icons.arrowUpRight}</div>
          <div class="people-card-info">
            <span class="people-role-badge">${f.role || f.title || ''}</span>
            <h3 class="font-display font-bold" style="font-size:1.125rem;">${f.name}</h3>
          </div>
        </div>
      `).join('');
    }

    // 8. Interactive Team Grid
    renderInteractiveTeam();

    // 9. Interactive Events Listing
    renderEventsFeed();

    // 10. Highlights gallery
    const highlights = document.getElementById('highlightsGrid');
    if (highlights && gallery.length > 0) {
      highlights.innerHTML = gallery.map((g, i) => `
        <div class="masonry-item glass-card reveal">
          <img src="${g.imageUrl || g}" alt="Event Highlight ${i + 1}" loading="lazy">
        </div>
      `).join('');
    }

    // 11. Blog previews
    const blogList = document.getElementById('blogListContainer');
    if (blogList && blogs.length > 0) {
      blogList.innerHTML = blogs.filter(b => b.status === 'PUBLISHED').map(b => `
        <div class="blog-item-card glass-card reveal" style="border-radius:1.5rem;overflow:hidden;cursor:pointer;" data-id="${b.id}">
          <div class="flex flex-col md:flex-row" style="min-height:16rem;">
            <div style="position:relative;flex:1;min-height:14rem;overflow:hidden;">
              <img src="${b.coverImage || 'images/gallery/gallery-1.jpg'}" alt="${b.title}" style="width:100%;height:100%;object-fit:cover;">
              <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.3), transparent);pointer-events:none;"></div>
              <span style="position:absolute;top:1rem;left:1rem;background:#fff;color:#000;font-size:0.6875rem;font-weight:700;padding:0.25rem 0.75rem;border-radius:9999px;text-transform:uppercase;">${b.category || 'Article'}</span>
              <div class="glass-corner">${Icons.arrowUpRight}</div>
              <div style="position:absolute;bottom:1.5rem;left:1.5rem;right:1.5rem;pointer-events:none;">
                <h3 class="font-display font-bold text-white" style="font-size:clamp(1.25rem, 3vw, 1.75rem);line-height:1.2;margin-bottom:0.5rem;">${b.title}</h3>
                <div style="display:flex;align-items:center;gap:0.75rem;font-size:0.75rem;color:#d4d4d4;">
                  <span>${Icons.calendar} ${new Date(b.publishedAt || b.createdAt).toLocaleDateString()}</span>
                  <span style="width:4px;height:4px;border-radius:50%;background:#d4d4d4;"></span>
                  <span>${Icons.clock} ${b.readTime || '5 min read'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `).join('');

      // Bind click triggers to open popup modal
      blogList.querySelectorAll('.blog-item-card').forEach(card => {
        card.addEventListener('click', () => {
          const post = blogs.find(x => x.id === card.dataset.id);
          if (post) {
            document.getElementById('modalBlogTitle').textContent = post.title;
            document.getElementById('modalBlogAuthor').textContent = `🧑 By ${post.authorName || 'E-Cell Team'}`;
            document.getElementById('modalBlogDate').textContent = `📅 ${new Date(post.publishedAt || post.createdAt).toLocaleDateString()}`;
            document.getElementById('modalBlogCategory').textContent = `🔖 ${post.category || 'Article'}`;
            document.getElementById('modalBlogContent').textContent = post.content || '';
            document.getElementById('blogOverlay').classList.add('open');
          }
        });
      });
    }

    // 12. FAQ
    const faqList = document.getElementById('faqList');
    const faqs = homepageContent?.faq || [
      { question: "How to join E-Cell?", answer: "Applications open at the beginning of each semester. We host recruitments via interactive interviews. Keep an eye on our Instagram for details!" },
      { question: "How to pitch a startup idea?", answer: "You can pitch your startup MVP directly at our flagship startup events. Selected founders get mentorship and seed funds." }
    ];
    if (faqList) {
      faqList.innerHTML = faqs.map((f, i) => `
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

      faqList.querySelectorAll('.faq-item').forEach(item => {
        item.querySelector('.faq-question').addEventListener('click', () => {
          const isOpen = item.classList.contains('open');
          faqList.querySelectorAll('.faq-item').forEach(el => el.classList.remove('open'));
          if (!isOpen) item.classList.add('open');
        });
      });
    }

  } catch (err) {
    console.error('Failed hydration:', err);
  } finally {
    // Scroll reveal binding
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
}

// ── Interactive Team Grid Hydration ────────────────────────────────

function renderInteractiveTeam() {
  const container = document.getElementById('departmentsList');
  const desktopBox = document.getElementById('desktopMemberGrid');
  const overlayTitle = document.getElementById('deptTitleOverlay');
  const overlayCount = document.getElementById('deptCountOverlay');

  if (!container) return;

  const activeMembers = teamMembers.filter(m => m.active !== false);
  const deptMap = {};
  activeMembers.forEach(m => {
    const dept = m.department || 'Core';
    if (!deptMap[dept]) deptMap[dept] = [];
    deptMap[dept].push({ name: m.name, role: m.position || 'Member', img: m.photoUrl });
  });

  const depts = Object.keys(deptMap).map(name => ({
    name, count: deptMap[name].length, members: deptMap[name]
  }));

  if (depts.length === 0) {
    container.innerHTML = `<p style="color:#737373;">No members registered.</p>`;
    return;
  }

  container.innerHTML = depts.map((d, i) => {
    const isAct = i === hoveredDeptIndex;
    const inlineGrid = d.members.map(m => `<img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`).join('');
    
    return `
      <div class="team-dept-row group ${isAct ? 'opacity-100' : 'opacity-40'}" data-idx="${i}" style="cursor:pointer;padding-bottom:1.5rem;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;gap:1.5rem;transition:all 0.3s;">
        <span style="font-family:monospace;font-size:0.875rem;color:#737373;width:2rem;margin-top:0.375rem;">${(i + 1).toString().padStart(2,'0')}</span>
        <div style="flex:1;">
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <h2 class="font-display font-bold text-white" style="font-size:clamp(1.25rem, 3vw, 1.75rem);">${d.name}</h2>
            <span class="text-xs font-mono text-neutral-500" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:9999px;padding:0.125rem 0.625rem;">×${d.count}</span>
          </div>
          <span class="text-xs uppercase tracking-widest text-neutral-400" style="display:block;margin-top:0.5rem;">${d.name} Team</span>
          
          <!-- Mobile Inline -->
          <div class="mobile-inline-grid" style="height:${isAct ? '16rem' : '0'};opacity:${isAct ? '1' : '0'};overflow:hidden;border-radius:0.75rem;margin-top:${isAct ? '1.5rem' : '0'};transition:all 0.5s;">
            <div class="grid grid-cols-2" style="height:100%;gap:0.25rem;">${inlineGrid}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Update desktop grid
  const currentDept = depts[hoveredDeptIndex] || depts[0];
  if (currentDept && desktopBox) {
    if (overlayTitle) overlayTitle.textContent = currentDept.name;
    if (overlayCount) overlayCount.textContent = `${currentDept.count} Members`;
    desktopBox.innerHTML = `
      <div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(2, 1fr);gap:0.25rem;">
        ${currentDept.members.map(m => `<img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`).join('')}
      </div>
    `;
  }

  // Row selectors
  container.querySelectorAll('.team-dept-row').forEach(row => {
    row.addEventListener('mouseenter', () => {
      hoveredDeptIndex = parseInt(row.dataset.idx);
      renderInteractiveTeam();
    });
    row.addEventListener('click', () => {
      hoveredDeptIndex = parseInt(row.dataset.idx);
      renderInteractiveTeam();
    });
  });

  // Toggle grid display
  const viewer = document.querySelector('.team-right-side-viewer');
  if (viewer) {
    viewer.style.display = window.innerWidth >= 1024 ? 'block' : 'none';
  }
}

// ── Interactive Events Layout ──────────────────────────────────────

function renderEventsFeed() {
  const container = document.getElementById('eventsListContainer');
  if (!container) return;

  if (eventsList.length === 0) {
    container.innerHTML = `<p style="color:#737373;text-align:center;padding:4rem 0;">No active events.</p>`;
    return;
  }

  container.innerHTML = eventsList.map((e) => {
    const isLive = e.status === 'LIVE' || e.status === 'Live';
    const statusText = isLive ? 'Live' : e.status === 'UPCOMING' || e.status === 'Upcoming' ? 'Upcoming' : 'Completed';
    const isReg = registeredEvents[e.id];

    return `
      <div class="event-item-wrapper glass-card reveal" id="event-card-${e.id}" style="border-radius:1.5rem;overflow:hidden;margin-bottom:2.5rem;">
        <div class="event-item-flex" style="display:flex;flex-direction:column;min-height:26rem;position:relative;">
          
          <div class="event-item-img-part" style="position:relative;flex:1;min-height:16rem;overflow:hidden;cursor:pointer;">
            <img src="${e.bannerImage || 'images/events/event-1.jpg'}" alt="${e.title}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.7s;">
            <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.4), transparent);pointer-events:none;"></div>
            
            <span class="event-status-badge ${isLive ? 'live-badge-glow' : ''}" style="position:absolute;top:1.5rem;left:1.5rem;background:#fff;color:#000;font-size:0.75rem;font-weight:700;padding:0.375rem 0.875rem;border-radius:9999px;display:flex;align-items:center;gap:0.5rem;text-transform:uppercase;">
              ${isLive ? `<span class="live-dot"></span>` : ''}
              ${statusText} Event
            </span>
            <div class="glass-corner">${Icons.arrowUpRight}</div>

            <div style="position:absolute;bottom:1.5rem;left:1.5rem;right:1.5rem;z-index:10;pointer-events:none;">
              <h3 class="font-display font-bold text-white" style="font-size:clamp(1.5rem, 4vw, 2.5rem);text-transform:uppercase;letter-spacing:-0.025em;margin-bottom:0.75rem;">${e.title}</h3>
              <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
                <span class="info-chip">${Icons.calendar} ${new Date(e.date).toLocaleDateString()}</span>
                <span class="info-chip">${Icons.clock} ${e.time}</span>
                <span class="info-chip">${Icons.mapPin} ${e.venue}</span>
              </div>
              <div class="click-to-register-hint" style="margin-top:1rem;font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#fff;opacity:0.8;display:inline-flex;align-items:center;gap:0.25rem;">
                Click to open registration form
                ${Icons.arrowUpRight}
              </div>
            </div>
          </div>

          <div class="event-item-form-part" style="display:none;padding:2.5rem;background:#050505;border-top:1px solid rgba(255,255,255,0.1);z-index:10;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:1rem;">
              <h4 style="font-family:'Space Grotesk',sans-serif;font-size:1.25rem;font-weight:700;text-transform:uppercase;">Event Registration</h4>
              <button class="close-form-btn" style="background:none;border:1px solid rgba(255,255,255,0.2);border-radius:9999px;padding:0.25rem 1rem;color:#a3a3a3;font-size:0.75rem;">Close ✕</button>
            </div>

            <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;margin-bottom:1.5rem;">${e.description}</p>

            <div class="form-container-box">
              ${isReg ? `
                <div style="background:rgba(6,78,59,0.3);border:1px solid rgba(52,211,153,0.3);border-radius:1rem;padding:1.5rem;text-align:center;">
                  <span style="font-size:1.5rem;color:#34d399;display:block;margin-bottom:0.5rem;">✓</span>
                  <h5 style="color:#fff;font-weight:700;margin-bottom:0.25rem;">Registration Confirmed!</h5>
                  <p style="color:#a7f3d0;font-size:0.75rem;">We saved your sign-up details.</p>
                </div>
              ` : `
                <form id="regForm-${e.id}" class="event-reg-form" style="display:flex;flex-direction:column;gap:1rem;">
                  <input type="text" placeholder="Full Name *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                  <div class="grid grid-cols-1 sm:grid-cols-2" style="gap:1rem;">
                    <input type="email" placeholder="Email Address *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                    <input type="text" placeholder="Student Roll No. *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                  </div>
                  <button type="submit" class="btn-primary" style="width:100%;justify-content:center;padding:0.75rem 1.5rem;border-radius:0.75rem;font-size:0.75rem;margin-top:0.5rem;">Complete Registration</button>
                </form>
              `}
            </div>
          </div>

        </div>
      </div>
    `;
  }).join('');

  // Forms binding
  eventsList.forEach(e => {
    const card = document.getElementById(`event-card-${e.id}`);
    if (!card) return;

    const imgPart = card.querySelector('.event-item-img-part');
    const formPart = card.querySelector('.event-item-form-part');
    const closeBtn = card.querySelector('.close-form-btn');

    imgPart.addEventListener('click', () => {
      formPart.style.display = 'block';
      imgPart.querySelector('.click-to-register-hint').style.display = 'none';
      imgPart.querySelector('img').style.transform = 'scale(1.02)';
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        formPart.style.display = 'none';
        imgPart.querySelector('.click-to-register-hint').style.display = 'inline-flex';
        imgPart.querySelector('img').style.transform = '';
      });
    }

    const form = card.querySelector(`#regForm-${e.id}`);
    if (form) {
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const inputs = form.querySelectorAll('input');
        const name = inputs[0].value.trim();
        const email = inputs[1].value.trim();
        const studentId = inputs[2].value.trim();

        try {
          const confCode = 'REG-' + Math.random().toString(36).substr(2, 6).toUpperCase();
          await create('registrations', {
            name, email, studentId,
            eventId: String(e.id),
            eventTitle: e.title,
            confirmationCode: confCode,
            status: 'APPROVED'
          });

          registeredEvents[e.id] = true;
          showToast(`Successfully registered for ${e.title}! Confirmation: ${confCode}`);
          renderEventsFeed();
        } catch (err) {
          console.error(err);
          alert('Failed to complete registration.');
        }
      });
    }
  });
}

// ── Contact Us Submission ──────────────────────────────────────────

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
      alert('Required values are missing.');
      return;
    }

    try {
      await create('contacts', data);
      showToast(`Thank you, ${data.firstName}! We received your message.`);
      form.reset();
    } catch (err) {
      console.error(err);
    }
  });
}

// ── Navbar Active Indicator Link Highlighter ──────────────────────────

function initScrollListener() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.navbar-links a');

  window.addEventListener('scroll', () => {
    let currentId = '';
    const scrollPos = window.scrollY + 180;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute('id');
      }
    });

    if (currentId) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
      });
    }
  });
}

// ── DOM Ready Initializations ──────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  renderMarquee('SPEC', 'marquee1');
  renderMarquee('ECELL', 'marquee2');
  hydratePage();
  initScrollListener();
  window.addEventListener('resize', renderInteractiveTeam);
});
export { Icons };
