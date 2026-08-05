/* ======================================================================
   Events Page Logic — Listing, Countdown, Registration Modal
   ====================================================================== */

import { Icons, showToast, initScrollReveal } from './app.js';
import { getAll, create } from './firebase-config.js';

let eventsList = [];
let registeredEvents = {};

// ── Countdown Hook ─────────────────────────────────────────────────

function initCountdown(element, deadlineStr) {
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

    element.innerHTML = units.map(u => `
      <div class="countdown-unit">
        <span class="countdown-value">${String(u.value).padStart(2, '0')}</span>
        <span class="countdown-label">${u.label}</span>
      </div>
    `).join('');
  }

  update();
  const timer = setInterval(update, 1000);
  element.dataset.timerId = timer;
}

// ── Render Events Grid/Accordion ───────────────────────────────────

function renderEvents() {
  const container = document.getElementById('eventsListContainer');
  if (!container) return;

  if (eventsList.length === 0) {
    container.innerHTML = `<p style="color:#737373;text-align:center;padding:4rem 0;">No events listed yet. Check back soon!</p>`;
    return;
  }

  container.innerHTML = eventsList.map((e) => {
    const isLive = e.status === 'LIVE' || e.status === 'Live';
    const statusText = isLive ? 'Live' : e.status === 'UPCOMING' || e.status === 'Upcoming' ? 'Upcoming' : 'Completed';
    const isRegistered = registeredEvents[e.id];

    return `
      <div class="event-item-wrapper glass-card reveal" id="event-card-${e.id}" style="border-radius:1.5rem;overflow:hidden;margin-bottom:2.5rem;position:relative;">
        
        <!-- Combined Container -->
        <div class="event-item-flex" style="display:flex;flex-direction:column;min-height:26rem;position:relative;">
          
          <!-- Image Portion -->
          <div class="event-item-img-part" style="position:relative;flex:1;min-height:16rem;overflow:hidden;cursor:pointer;">
            <img src="${e.bannerImage || e.img || 'images/events/event-1.jpg'}" alt="${e.title}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.7s;">
            <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.4), transparent);pointer-events:none;"></div>
            
            <!-- Badges -->
            <span class="event-status-badge ${isLive ? 'live-badge-glow' : ''}" style="position:absolute;top:1.5rem;left:1.5rem;background:#fff;color:#000;font-size:0.75rem;font-weight:700;padding:0.375rem 0.875rem;border-radius:9999px;display:flex;align-items:center;gap:0.5rem;text-transform:uppercase;">
              ${isLive ? `<span class="live-dot" style="width:0.5rem;height:0.5rem;display:inline-block;background:#10b981;border-radius:50%;"></span>` : ''}
              ${statusText} Event
            </span>
            
            <div class="glass-corner">${Icons.arrowUpRight}</div>

            <!-- Title Overlay -->
            <div style="position:absolute;bottom:1.5rem;left:1.5rem;right:1.5rem;z-index:10;pointer-events:none;">
              <h3 class="font-display font-bold text-white" style="font-size:clamp(1.5rem, 4vw, 2.5rem);text-transform:uppercase;letter-spacing:-0.025em;margin-bottom:0.75rem;">${e.title}</h3>
              <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
                ${e.date ? `<span class="info-chip">${Icons.calendar} ${new Date(e.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>` : ''}
                ${e.time ? `<span class="info-chip">${Icons.clock} ${e.time}</span>` : ''}
                ${e.venue ? `<span class="info-chip">${Icons.mapPin} ${e.venue}</span>` : ''}
              </div>
              <div class="click-to-register-hint" style="margin-top:1rem;font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#fff;opacity:0.8;display:inline-flex;align-items:center;gap:0.25rem;">
                Click to open registration form
                ${Icons.arrowUpRight}
              </div>
            </div>
          </div>

          <!-- Form / Details Portion (Hidden initially) -->
          <div class="event-item-form-part" style="display:none;padding:2.5rem;background:#050505;border-top:1px solid rgba(255,255,255,0.1);z-index:10;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;border-b:1px solid rgba(255,255,255,0.1);padding-bottom:1rem;">
              <h4 style="font-family:'Space Grotesk',sans-serif;font-size:1.25rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">Event Registration</h4>
              <button class="close-form-btn" style="background:none;border:1px solid rgba(255,255,255,0.2);border-radius:9999px;padding:0.25rem 1rem;color:#a3a3a3;font-size:0.75rem;text-transform:uppercase;">Close ✕</button>
            </div>

            <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;margin-bottom:1.5rem;">${e.description}</p>

            <div style="margin-bottom:2rem;padding-top:1rem;border-top:1px solid rgba(255,255,255,0.1);">
              <p style="font-size:0.625rem;text-transform:uppercase;letter-spacing:0.1em;color:#a3a3a3;margin-bottom:0.75rem;text-align:center;font-family:monospace;">Registration Deadline Countdown</p>
              <div class="countdown" id="countdown-${e.id}" style="justify-content:center;"></div>
            </div>

            <div class="form-container-box">
              ${isRegistered ? `
                <div style="background:rgba(6,78,59,0.3);border:1px solid rgba(52,211,153,0.3);border-radius:1rem;padding:1.5rem;text-align:center;">
                  <span style="font-size:1.5rem;color:#34d399;display:block;margin-bottom:0.5rem;">✓</span>
                  <h5 style="color:#fff;font-weight:700;margin-bottom:0.25rem;">Registration Confirmed!</h5>
                  <p style="color:#a7f3d0;font-size:0.75rem;">Your code has been saved. See you at the event!</p>
                </div>
              ` : `
                <form id="regForm-${e.id}" class="event-reg-form" style="display:flex;flex-direction:column;gap:1rem;">
                  <input type="text" placeholder="Full Name *" required style="width:100%;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.75rem;padding:0.75rem 1rem;color:#fff;font-size:0.75rem;">
                  <div style="display:grid;grid-template-columns:1fr;gap:1rem;@media(min-width:640px){grid-template-columns:1fr 1fr;}">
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

  // Register Event Click Handlers
  eventsList.forEach((e) => {
    const card = document.getElementById(`event-card-${e.id}`);
    if (!card) return;

    const imgPart = card.querySelector('.event-item-img-part');
    const formPart = card.querySelector('.event-item-form-part');
    const closeBtn = card.querySelector('.close-form-btn');
    const ctdEl = card.querySelector(`#countdown-${e.id}`);

    imgPart.addEventListener('click', () => {
      // Close all other open forms
      document.querySelectorAll('.event-item-form-part').forEach(el => {
        el.style.display = 'none';
        const p = el.closest('.event-item-wrapper');
        p.querySelector('.click-to-register-hint').style.display = 'inline-flex';
        p.querySelector('img').style.transform = '';
      });

      // Show current form
      formPart.style.display = 'block';
      imgPart.querySelector('.click-to-register-hint').style.display = 'none';
      imgPart.querySelector('img').style.transform = 'scale(1.03)';
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Start countdown
      const deadline = e.registrationDeadline || e.date || '2026-12-31T23:59:59';
      if (ctdEl) {
        if (ctdEl.dataset.timerId) clearInterval(parseInt(ctdEl.dataset.timerId));
        initCountdown(ctdEl, deadline);
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        formPart.style.display = 'none';
        imgPart.querySelector('.click-to-register-hint').style.display = 'inline-flex';
        imgPart.querySelector('img').style.transform = '';
        if (ctdEl && ctdEl.dataset.timerId) {
          clearInterval(parseInt(ctdEl.dataset.timerId));
        }
      });
    }

    // Submit form handler
    const form = card.querySelector(`#regForm-${e.id}`);
    if (form) {
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const inputs = form.querySelectorAll('input');
        const name = inputs[0].value.trim();
        const email = inputs[1].value.trim();
        const studentId = inputs[2].value.trim();

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Registering...';

        try {
          const confCode = 'REG-' + Math.random().toString(36).substr(2, 6).toUpperCase();
          const registration = {
            name,
            email,
            studentId,
            eventId: String(e.id),
            eventTitle: e.title,
            confirmationCode: confCode,
            status: 'PENDING',
          };

          await create('registrations', registration);
          registeredEvents[e.id] = true;
          showToast(`Successfully registered for ${e.title}! Code: ${confCode}`);
          
          // Re-render form part
          renderEvents();
          // Open the card again
          const newCard = document.getElementById(`event-card-${e.id}`);
          if (newCard) {
            newCard.querySelector('.event-item-form-part').style.display = 'block';
            newCard.querySelector('.click-to-register-hint').style.display = 'none';
          }
        } catch (err) {
          console.error(err);
          alert('Failed to register. Please try again.');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Complete Registration';
        }
      });
    }

  });
}

function renderGallery(gallery) {
  const grid = document.getElementById('highlightsGrid');
  if (!grid || !gallery.length) return;

  grid.innerHTML = gallery.map((g, i) => `
    <div class="masonry-item glass-card reveal">
      <img src="${g.imageUrl || g}" alt="Event Highlight ${i + 1}" loading="lazy">
    </div>
  `).join('');
}

// ── Load Data from Firebase ────────────────────────────────────────

async function loadEventsPageData() {
  try {
    const [events, gallery] = await Promise.all([
      getAll('events', { orderByField: 'createdAt', orderDir: 'desc' }),
      getAll('gallery', { orderByField: 'order', limitCount: 15 }),
    ]);

    eventsList = events;
    renderEvents();

    if (gallery.length > 0) {
      renderGallery(gallery);
    }
  } catch (err) {
    console.error('Failed to load events data:', err);
  } finally {
    initScrollReveal();
  }
}

// ── Initialize ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadEventsPageData();
});
