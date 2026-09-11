/* ======================================================================
   SPEC E-CELL SPA — Admin Views Builder
   ====================================================================== */

import { getAll, create, update, remove, getSiteContent, setSiteContent, loginAdmin } from './firebase-config.js';

// ── Shared Loader ──────────────────────────────────────────────────
const Loader = `<div style="display:flex;align-items:center;justify-content:center;padding:4rem 0;color:#a3a3a3;font-size:0.875rem;"><span class="live-dot" style="background:#fbbf24;margin-right:0.5rem;width:0.5rem;height:0.5rem;border-radius:50%;"></span>Loading console...</div>`;

// ── Cache / Local CMS lists ────────────────────────────────────────
let cmsEvents = [];
let cmsBlogs = [];
let cmsTeam = [];
let cmsGallery = [];
let cmsMessages = [];
let cmsRegistrations = [];
let cmsSettings = null;
let cmsHomepage = null;
let cmsAbout = null;

let currentEditId = null;

// ── 1. LOGIN VIEW ──────────────────────────────────────────────────
function AdminLoginView() {
  setTimeout(initLoginHandler, 50);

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

function initLoginHandler() {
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
      // Change hash to go to dashboard
      window.location.hash = '#/admin';
    } catch (err) {
      console.error(err);
      if (error) error.textContent = 'Invalid administrator credentials.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In to Portal';
    }
  });
}

// ── 2. DASHBOARD VIEW ──────────────────────────────────────────────
async function AdminDashboardView() {
  setTimeout(loadDashboardData, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Dashboard</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">E-Cell Administration Hub</p>
        </div>
        <div>
          <a href="#/" class="admin-btn admin-btn-secondary">View Live Website ↗</a>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card"><span class="stat-card-label">Events</span><span id="cEvents" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Blog Posts</span><span id="cBlogs" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Team Members</span><span id="cTeam" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Registrations</span><span id="cRegs" class="stat-card-value">...</span></div>
        <div class="stat-card"><span class="stat-card-label">Unread Messages</span><span id="cMsgs" class="stat-card-value">...</span></div>
      </div>

      <div style="margin-top:3rem;">
        <h2 class="font-display font-bold text-white" style="font-size:1.25rem;text-transform:uppercase;margin-bottom:1.5rem;letter-spacing:0.05em;">Recent Signups</h2>
        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr><th>#</th><th>Name</th><th>Email</th><th>Registered Event</th><th>Status</th></tr>
            </thead>
            <tbody id="dashboardRecentRegs">
              <tr><td colspan="5" style="text-align:center;">Loading...</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  `;
}

async function loadDashboardData() {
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
      tbody.innerHTML = sorted.map((r, i) => '<tr>' + `
          <td>${i+1}</td>
          <td>${r.name}</td>
          <td>${r.email}</td>
          <td>${r.eventTitle || 'Event'}</td>
          <td><span class="badge ${r.status === 'APPROVED' ? 'badge-success' : 'badge-warning'}">${r.status || 'PENDING'}</span></td>
        ` + '</tr>'
      ).join('');
    }
  } catch (err) {
    console.error(err);
  }
}

// ── 3. EVENTS CMS VIEW ──────────────────────────────────────────────
async function AdminEventsView() {
  setTimeout(loadEventsCMS, 50);

  return `
    <div>
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Manage Events</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Create and edit E-Cell events</p>
        </div>
        <div>
          <button id="addEventBtn" class="admin-btn admin-btn-primary">+ Add Event</button>
        </div>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr><th>#</th><th>Title</th><th>Date</th><th>Venue</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody id="eventsCMSBody">
            <tr><td colspan="6" style="text-align:center;">Loading...</td></tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- Modal -->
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
            <div class="form-group"><label>Event Time *</label><input type="text" name="time" placeholder="10:00 AM" required></div>
            <div class="form-group"><label>Venue *</label><input type="text" name="venue" required></div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label>Event Type *</label>
              <select name="isPaid" id="eventIsPaidSelect">
                <option value="FREE" selected>Free Event (₹0)</option>
                <option value="PAID">Paid Event (Requires Fee)</option>
              </select>
            </div>
            <div class="form-group" id="ticketPriceGroup" style="display:none;">
              <label>Ticket Price (₹) *</label>
              <input type="number" name="ticketPrice" placeholder="99" min="0" step="1">
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4" id="upiDetailsGroup" style="display:none;">
            <div class="form-group">
              <label>UPI ID *</label>
              <input type="text" name="upiId" placeholder="spececell@upi">
            </div>
            <div class="form-group">
              <label>UPI Payee Name</label>
              <input type="text" name="upiName" placeholder="SPEC E-CELL">
            </div>
          </div>
          <div class="form-group"><label>Registration Deadline *</label><input type="date" name="registrationDeadline" required></div>
          <div class="form-group"><label>Banner Image URL</label><input type="text" name="bannerImage"></div>
          <div class="form-group"><label>Description *</label><textarea name="description" rows="4" required></textarea></div>
          <div class="form-group"><label>WhatsApp Group Link</label><input type="url" name="whatsappLink" placeholder="https://chat.whatsapp.com/..."></div>

          <!-- ── CUSTOM REGISTRATION FIELDS BUILDER ── -->
          <div style="border:1px solid var(--admin-border);border-radius:0.75rem;padding:1.25rem;background:rgba(255,255,255,0.02);margin-top:1rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
              <p style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#60a5fa;font-weight:600;margin:0;">📝 Custom Registration Fields</p>
              <button type="button" id="addCustomFieldBtn" class="admin-btn admin-btn-secondary admin-btn-sm" style="font-size:0.7rem;">+ Add Field</button>
            </div>
            <p style="font-size:0.75rem;color:var(--admin-text-muted);margin-bottom:1rem;">Add extra questions to the registration form (like Google Forms). These fields will appear to attendees when registering.</p>
            <div id="customFieldsList" style="display:flex;flex-direction:column;gap:0.75rem;"></div>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:2rem;">
            <button type="button" class="admin-btn admin-btn-secondary" id="eventCancelBtn">Cancel</button>
            <button type="submit" class="admin-btn admin-btn-primary">Save Event</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Send Email Modal -->
    <div id="sendEmailModal" class="admin-modal-overlay">
      <div class="admin-modal">
        <div class="modal-header">
          <h3 class="modal-title">Send Event Passes</h3>
          <button id="sendEmailModalCloseBtn" class="modal-close">✕</button>
        </div>
        <form id="sendEmailForm" class="space-y-4">
          <p style="font-size:0.875rem;color:var(--admin-text-muted);margin-bottom:1rem;">This will email all APPROVED participants for this event with a QR Pass and your WhatsApp group link.</p>
          <div class="form-group"><label>WhatsApp Group Link *</label><input type="url" name="whatsappLink" required placeholder="https://chat.whatsapp.com/..."></div>
          <div style="display:flex;justify-content:flex-end;gap:1rem;margin-top:2rem;">
            <button type="button" class="admin-btn admin-btn-secondary" id="sendEmailCancelBtn">Cancel</button>
            <button type="submit" class="admin-btn admin-btn-primary">Send Emails</button>
          </div>
        </form>
      </div>
    </div>
    </div>
  `;
}

async function loadEventsCMS() {
  try {
    cmsEvents = await getAll('events', { orderByField: 'createdAt', orderDir: 'desc' });
    renderEventsCMSTable();

    // Attach binds
    document.getElementById('addEventBtn').addEventListener('click', () => openEventModal());
    document.getElementById('modalCloseBtn').addEventListener('click', closeEventModal);
    document.getElementById('eventCancelBtn').addEventListener('click', closeEventModal);
    document.getElementById('eventForm').addEventListener('submit', handleEventSubmit);
    document.getElementById('addCustomFieldBtn').addEventListener('click', () => addCustomFieldRow());

    const emailModalClose = document.getElementById('sendEmailModalCloseBtn');
    if(emailModalClose) emailModalClose.addEventListener('click', closeSendEmailModal);
    const emailCancel = document.getElementById('sendEmailCancelBtn');
    if(emailCancel) emailCancel.addEventListener('click', closeSendEmailModal);
    const emailForm = document.getElementById('sendEmailForm');
    if(emailForm) emailForm.addEventListener('submit', handleSendEmailSubmit);
  } catch (err) {
    console.error(err);
  }
}

function renderEventsCMSTable() {
  const tbody = document.getElementById('eventsCMSBody');
  if (!tbody) return;

  if (cmsEvents.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No events registered.</td></tr>`;
    return;
  }

  tbody.innerHTML = cmsEvents.map((e, idx) => '<tr>' + `
      <td>${idx+1}</td>
      <td style="font-weight:600;">${e.title}</td>
      <td>${e.date ? new Date(e.date).toLocaleDateString() : 'N/A'}</td>
      <td>${e.venue || 'N/A'}</td>
      <td><span class="badge ${e.status === 'LIVE' ? 'badge-success' : 'badge-warning'}">${e.status}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm edit-event" data-id="${e.id}">Edit</button>
        <button class="admin-btn admin-btn-secondary admin-btn-sm send-email-event" data-id="${e.id}">Send Email</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-event" data-id="${e.id}">Delete</button>
      </td>
    ` + '</tr>'
  ).join('');

  tbody.querySelectorAll('.edit-event').forEach(btn => {
    btn.addEventListener('click', () => openEventModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-event').forEach(btn => {
    btn.addEventListener('click', () => handleEventDelete(btn.dataset.id));
  });

  tbody.querySelectorAll('.send-email-event').forEach(btn => {
    btn.addEventListener('click', () => openSendEmailModal(btn.dataset.id));
  });
}

// ── Custom Fields Builder Helpers ─────────────────────────────────
function addCustomFieldRow(data = {}) {
  const list = document.getElementById('customFieldsList');
  if (!list) return;
  const idx = list.children.length;
  const row = document.createElement('div');
  row.className = 'custom-field-row';
  row.style.cssText = 'display:flex;gap:0.75rem;align-items:center;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:0.75rem;padding:0.75rem;';
  row.innerHTML = `
    <input type="text" class="cf-label" placeholder="Field Label (e.g. College Name, GitHub URL)" value="${data.label || ''}" style="flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.5rem;padding:0.5rem 0.75rem;color:#fff;font-size:0.75rem;">
    <select class="cf-type" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.5rem;padding:0.5rem 0.75rem;color:#fff;font-size:0.75rem;width:120px;">
      <option value="text" ${(data.type||'text') === 'text' ? 'selected' : ''}>Text</option>
      <option value="number" ${data.type === 'number' ? 'selected' : ''}>Number</option>
      <option value="email" ${data.type === 'email' ? 'selected' : ''}>Email</option>
      <option value="url" ${data.type === 'url' ? 'selected' : ''}>URL</option>
      <option value="textarea" ${data.type === 'textarea' ? 'selected' : ''}>Long Text</option>
      <option value="dropdown" ${data.type === 'dropdown' ? 'selected' : ''}>Dropdown</option>
    </select>
    <label style="display:flex;align-items:center;gap:0.375rem;color:#a3a3a3;font-size:0.7rem;white-space:nowrap;cursor:pointer;">
      <input type="checkbox" class="cf-required" ${data.required ? 'checked' : ''} style="accent-color:#fbbf24;"> Required
    </label>
    <button type="button" class="cf-remove admin-btn admin-btn-danger admin-btn-sm" style="font-size:0.65rem;padding:0.25rem 0.5rem;">✕</button>
  `;
  // Show options field for dropdown type
  const typeSelect = row.querySelector('.cf-type');
  const optionsInput = document.createElement('input');
  optionsInput.type = 'text';
  optionsInput.className = 'cf-options';
  optionsInput.placeholder = 'Comma-separated options';
  optionsInput.value = data.options || '';
  optionsInput.style.cssText = 'flex:1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:0.5rem;padding:0.5rem 0.75rem;color:#fff;font-size:0.75rem;display:' + (data.type === 'dropdown' ? 'block' : 'none') + ';margin-top:0.5rem;';
  row.appendChild(optionsInput);
  typeSelect.addEventListener('change', () => {
    optionsInput.style.display = typeSelect.value === 'dropdown' ? 'block' : 'none';
  });
  row.querySelector('.cf-remove').addEventListener('click', () => row.remove());
  list.appendChild(row);
}

function getCustomFieldsFromUI() {
  const list = document.getElementById('customFieldsList');
  if (!list) return [];
  const fields = [];
  list.querySelectorAll('.custom-field-row').forEach(row => {
    const label = row.querySelector('.cf-label').value.trim();
    if (!label) return;
    fields.push({
      label,
      type: row.querySelector('.cf-type').value,
      required: row.querySelector('.cf-required').checked,
      options: row.querySelector('.cf-options')?.value.trim() || ''
    });
  });
  return fields;
}

function clearCustomFieldsUI() {
  const list = document.getElementById('customFieldsList');
  if (list) list.innerHTML = '';
}

function openEventModal(id = null) {
  currentEditId = id;
  const modal = document.getElementById('eventModal');
  const title = document.getElementById('modalTitle');
  const form = document.getElementById('eventForm');
  
  const isPaidSelect = form.querySelector('[name="isPaid"]');
  if (isPaidSelect && !isPaidSelect.dataset.listenerAttached) {
    isPaidSelect.dataset.listenerAttached = 'true';
    isPaidSelect.addEventListener('change', (e) => togglePaymentInputs(e.target.value));
  }

  if (id) {
    title.textContent = 'Edit Event';
    const e = cmsEvents.find(x => x.id === id);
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

      const isPaidVal = e.isPaid || (e.ticketPrice && parseFloat(e.ticketPrice) > 0) ? 'PAID' : 'FREE';
      form.querySelector('[name="isPaid"]').value = isPaidVal;
      form.querySelector('[name="ticketPrice"]').value = e.ticketPrice || '';
      form.querySelector('[name="upiId"]').value = e.upiId || '';
      form.querySelector('[name="upiName"]').value = e.upiName || 'SPEC E-CELL';
      togglePaymentInputs(isPaidVal);

      // Load custom fields
      clearCustomFieldsUI();
      if (e.customFields && Array.isArray(e.customFields)) {
        e.customFields.forEach(cf => addCustomFieldRow(cf));
      }
    }
  } else {
    title.textContent = 'Add Event';
    form.reset();
    togglePaymentInputs('FREE');
    clearCustomFieldsUI();
  }
}

function togglePaymentInputs(val) {
  const pGrp = document.getElementById('ticketPriceGroup');
  const uGrp = document.getElementById('upiDetailsGroup');
  if (pGrp && uGrp) {
    pGrp.style.display = val === 'PAID' ? 'block' : 'none';
    uGrp.style.display = val === 'PAID' ? 'block' : 'none';
  }
}

function closeEventModal() {
  document.getElementById('eventModal').classList.remove('open');
  currentEditId = null;
}

async function handleEventSubmit(ev) {
  ev.preventDefault();
  const form = ev.target;
  const isPaidVal = form.querySelector('[name="isPaid"]').value;
  const isPaid = isPaidVal === 'PAID';
  const ticketPrice = isPaid ? (parseFloat(form.querySelector('[name="ticketPrice"]').value) || 0) : 0;
  const upiId = isPaid ? form.querySelector('[name="upiId"]').value.trim() : '';
  const upiName = isPaid ? (form.querySelector('[name="upiName"]').value.trim() || 'SPEC E-CELL') : '';

  const data = {
    title: form.querySelector('[name="title"]').value.trim(),
    status: form.querySelector('[name="status"]').value,
    date: form.querySelector('[name="date"]').value,
    time: form.querySelector('[name="time"]').value.trim(),
    venue: form.querySelector('[name="venue"]').value.trim(),
    bannerImage: form.querySelector('[name="bannerImage"]').value.trim() || 'images/events/event-1.jpg',
    registrationDeadline: form.querySelector('[name="registrationDeadline"]').value,
    description: form.querySelector('[name="description"]').value.trim(),
    whatsappLink: form.querySelector('[name="whatsappLink"]').value.trim(),
    isPaid,
    ticketPrice,
    upiId,
    upiName
  };

  // Collect custom fields
  data.customFields = getCustomFieldsFromUI();

  try {
    if (currentEditId) {
      await update('events', currentEditId, data);
    } else {
      await create('events', data);
    }
    closeEventModal();
    await loadEventsCMS();
  } catch (err) {
    console.error(err);
    alert('Failed to save event.');
  }
}

async function handleEventDelete(id) {
  if (confirm('Delete this event?')) {
    try {
      await remove('events', id);
      await loadEventsCMS();
    } catch (err) {
      console.error(err);
    }
  }
}

let currentEmailEventId = null;

function openSendEmailModal(id) {
  currentEmailEventId = id;
  const modal = document.getElementById('sendEmailModal');
  const form = document.getElementById('sendEmailForm');
  form.reset();
  // Pre-fill WhatsApp link from event data
  const eventData = cmsEvents.find(e => e.id === id);
  if (eventData && eventData.whatsappLink) {
    form.querySelector('[name="whatsappLink"]').value = eventData.whatsappLink;
  }
  modal.classList.add('open');
}

function closeSendEmailModal() {
  document.getElementById('sendEmailModal').classList.remove('open');
  currentEmailEventId = null;
}

async function handleSendEmailSubmit(ev) {
  ev.preventDefault();
  const form = ev.target;
  const whatsappLink = form.querySelector('[name="whatsappLink"]').value.trim();
  const submitBtn = form.querySelector('button[type="submit"]');

  if (!currentEmailEventId) return;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  try {
    const allRegs = await getAll('registrations');
    const eventRegs = allRegs.filter(r => r.eventId === currentEmailEventId && r.status === 'APPROVED');
    const eventDetails = cmsEvents.find(e => e.id === currentEmailEventId);

    if (eventRegs.length === 0) {
      alert('No approved participants found for this event.');
      closeSendEmailModal();
      return;
    }

    if (typeof emailjs === 'undefined') {
      alert('EmailJS SDK not found. Please ensure it is loaded.');
      closeSendEmailModal();
      return;
    }

    // Initialize EmailJS with Public Key
    // emailjs.init("YOUR_PUBLIC_KEY"); // TODO: REPLACE WITH ACTUAL PUBLIC KEY

    let successCount = 0;
    for (const reg of eventRegs) {
      try {
        const templateParams = {
          to_email: reg.email,
          to_name: reg.name,
          event_name: eventDetails ? eventDetails.title : 'E-Cell Event',
          whatsapp_link: whatsappLink,
          qr_code: reg.confirmationCode || reg.id
        };

        // await emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", templateParams); // TODO: REPLACE WITH ACTUAL IDS
        
        // Simulating the email send due to missing credentials
        console.log(`Simulated sending email to ${reg.email} with template:`, templateParams);
        successCount++;
      } catch (err) {
        console.error('Failed to send email to:', reg.email, err);
      }
    }

    alert(`Emails sent successfully to ${successCount} participants! (Note: Simulated. Update EmailJS keys in code to send real emails.)`);
    closeSendEmailModal();
  } catch (err) {
    console.error(err);
    alert('Failed to send emails.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Emails';
  }
}

// ── 4. BLOGS CMS VIEW ──────────────────────────────────────────────
async function AdminBlogsView() {
  setTimeout(loadBlogsCMS, 50);

  return `
    <div>
      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1 class="admin-title">Manage Blogs</h1>
            <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Write articles and news updates</p>
          </div>
          <div>
            <button id="addBlogBtn" class="admin-btn admin-btn-primary">+ Add Post</button>
          </div>
        </div>

        <div class="admin-table-container">
          <table class="admin-table">
            <thead>
              <tr><th>#</th><th>Title</th><th>Author</th><th>Category</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody id="blogsCMSBody">
              <tr><td colspan="6" style="text-align:center;">Loading...</td></tr>
            </tbody>
          </table>
        </div>
      </main>

      <!-- Modal -->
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

async function loadBlogsCMS() {
  try {
    cmsBlogs = await getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' });
    renderBlogsCMSTable();

    document.getElementById('addBlogBtn').addEventListener('click', () => openBlogModal());
    document.getElementById('blogModalCloseBtn').addEventListener('click', closeBlogModal);
    document.getElementById('blogCancelBtn').addEventListener('click', closeBlogModal);
    document.getElementById('blogForm').addEventListener('submit', handleBlogSubmit);
  } catch (err) {
    console.error(err);
  }
}

function renderBlogsCMSTable() {
  const tbody = document.getElementById('blogsCMSBody');
  if (!tbody) return;

  if (cmsBlogs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No blogs written.</td></tr>`;
    return;
  }

  tbody.innerHTML = cmsBlogs.map((b, idx) => '<tr>' + `
      <td>${idx+1}</td>
      <td style="font-weight:600;">${b.title}</td>
      <td>${b.authorName || 'N/A'}</td>
      <td>${b.category || 'N/A'}</td>
      <td><span class="badge ${b.status === 'PUBLISHED' ? 'badge-success' : 'badge-warning'}">${b.status || 'DRAFT'}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm edit-blog" data-id="${b.id}">Edit</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-blog" data-id="${b.id}">Delete</button>
      </td>
    ` + '</tr>'
  ).join('');

  tbody.querySelectorAll('.edit-blog').forEach(btn => {
    btn.addEventListener('click', () => openBlogModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-blog').forEach(btn => {
    btn.addEventListener('click', () => handleBlogDelete(btn.dataset.id));
  });
}

function openBlogModal(id = null) {
  currentEditId = id;
  const modal = document.getElementById('blogModal');
  const title = document.getElementById('blogModalTitle');
  const form = document.getElementById('blogForm');

  modal.classList.add('open');

  if (id) {
    title.textContent = 'Edit Blog Post';
    const b = cmsBlogs.find(x => x.id === id);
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
  } else {
    title.textContent = 'Add Blog Post';
    form.reset();
  }
}

function closeBlogModal() {
  document.getElementById('blogModal').classList.remove('open');
  currentEditId = null;
}

async function handleBlogSubmit(ev) {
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
    closeBlogModal();
    await loadBlogsCMS();
  } catch (err) {
    console.error(err);
  }
}

async function handleBlogDelete(id) {
  if (confirm('Delete post?')) {
    try {
      await remove('blogs', id);
      await loadBlogsCMS();
    } catch (err) {
      console.error(err);
    }
  }
}

// ── 5. TEAM CMS VIEW ───────────────────────────────────────────────
async function AdminTeamView() {
  setTimeout(loadTeamCMS, 50);

  return `
    <div>
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Manage Team</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Organize departments and list members</p>
        </div>
        <div>
          <button id="addTeamBtn" class="admin-btn admin-btn-primary">+ Add Member</button>
        </div>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Department</th><th>Position</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody id="teamCMSBody">
            <tr><td colspan="6" style="text-align:center;">Loading...</td></tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- Modal -->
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

async function loadTeamCMS() {
  try {
    cmsTeam = await getAll('team_members');
    renderTeamCMSTable();

    document.getElementById('addTeamBtn').addEventListener('click', () => openTeamModal());
    document.getElementById('teamModalCloseBtn').addEventListener('click', closeTeamModal);
    document.getElementById('teamCancelBtn').addEventListener('click', closeTeamModal);
    document.getElementById('teamForm').addEventListener('submit', handleTeamSubmit);
  } catch (err) {
    console.error(err);
  }
}

function renderTeamCMSTable() {
  const tbody = document.getElementById('teamCMSBody');
  if (!tbody) return;

  if (cmsTeam.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No team members registered.</td></tr>`;
    return;
  }

  tbody.innerHTML = cmsTeam.map((m, idx) => '<tr>' + `
      <td>${idx+1}</td>
      <td style="font-weight:600;">${m.name}</td>
      <td>${m.department || 'Core'}</td>
      <td>${m.position || 'Member'}</td>
      <td><span class="badge ${m.active !== false ? 'badge-success' : 'badge-danger'}">${m.active !== false ? 'Active' : 'Inactive'}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm edit-team" data-id="${m.id}">Edit</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-team" data-id="${m.id}">Delete</button>
      </td>
    ` + '</tr>'
  ).join('');

  tbody.querySelectorAll('.edit-team').forEach(btn => {
    btn.addEventListener('click', () => openTeamModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-team').forEach(btn => {
    btn.addEventListener('click', () => handleTeamDelete(btn.dataset.id));
  });
}

function openTeamModal(id = null) {
  currentEditId = id;
  const modal = document.getElementById('teamModal');
  const title = document.getElementById('teamModalTitle');
  const form = document.getElementById('teamForm');

  modal.classList.add('open');

  if (id) {
    title.textContent = 'Edit Member';
    const m = cmsTeam.find(x => x.id === id);
    if (m) {
      form.querySelector('[name="name"]').value = m.name || '';
      form.querySelector('[name="department"]').value = m.department || '';
      form.querySelector('[name="position"]').value = m.position || '';
      form.querySelector('[name="photoUrl"]').value = m.photoUrl || '';
      form.querySelector('[name="active"]').value = m.active !== false ? 'true' : 'false';
    }
  } else {
    title.textContent = 'Add Member';
    form.reset();
  }
}

function closeTeamModal() {
  document.getElementById('teamModal').classList.remove('open');
  currentEditId = null;
}

async function handleTeamSubmit(ev) {
  ev.preventDefault();
  const form = ev.target;
  const data = {
    name: form.querySelector('[name="name"]').value.trim(),
    department: form.querySelector('[name="department"]').value.trim(),
    position: form.querySelector('[name="position"]').value.trim(),
    photoUrl: form.querySelector('[name="photoUrl"]').value.trim() || 'images/team/member-1.jpg',
    active: form.querySelector('[name="active"]').value === 'true',
  };

  try {
    if (currentEditId) {
      await update('team_members', currentEditId, data);
    } else {
      await create('team_members', data);
    }
    closeTeamModal();
    await loadTeamCMS();
  } catch (err) {
    console.error(err);
  }
}

async function handleTeamDelete(id) {
  if (confirm('Delete member?')) {
    try {
      await remove('team_members', id);
      await loadTeamCMS();
    } catch (err) {
      console.error(err);
    }
  }
}

// ── 6. GALLERY CMS VIEW ────────────────────────────────────────────
async function AdminGalleryView() {
  setTimeout(loadGalleryCMS, 50);

  return `
    <div>
      <main class="admin-main">
        <div class="admin-header">
          <div>
            <h1 class="admin-title">Manage Gallery</h1>
            <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Manage event highlight photos</p>
          </div>
          <div>
            <button id="addPhotoBtn" class="admin-btn admin-btn-primary">+ Add Photo</button>
          </div>
        </div>

        <div class="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" style="gap:1.5rem;" id="galleryCMSGrid">
          ${Loader}
        </div>
      </main>

      <!-- Modal -->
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

async function loadGalleryCMS() {
  try {
    cmsGallery = await getAll('gallery', { orderByField: 'order' });
    renderGalleryCMSGrid();

    document.getElementById('addPhotoBtn').addEventListener('click', () => {
      document.getElementById('galleryModal').classList.add('open');
      document.getElementById('galleryForm').reset();
    });
    document.getElementById('galleryModalCloseBtn').addEventListener('click', () => document.getElementById('galleryModal').classList.remove('open'));
    document.getElementById('galleryCancelBtn').addEventListener('click', () => document.getElementById('galleryModal').classList.remove('open'));
    document.getElementById('galleryForm').addEventListener('submit', handleGallerySubmit);
  } catch (err) {
    console.error(err);
  }
}

function renderGalleryCMSGrid() {
  const container = document.getElementById('galleryCMSGrid');
  if (!container) return;

  if (cmsGallery.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);text-align:center;grid-column:span 4;padding:4rem 0;">No gallery items.</p>`;
    return;
  }

  container.innerHTML = cmsGallery.map(g => `
    <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;overflow:hidden;display:flex;flex-direction:column;">
      <div style="aspect-ratio:4/3;overflow:hidden;background:#000;">
        <img src="${g.imageUrl || g}" alt="Gallery item" style="width:100%;height:100%;object-fit:cover;">
      </div>
      <div style="padding:1rem;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:0.75rem;color:var(--admin-text-muted);">Order: ${g.order ?? '0'}</span>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-photo" data-id="${g.id}">Delete</button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.delete-photo').forEach(btn => {
    btn.addEventListener('click', () => handleGalleryDelete(btn.dataset.id));
  });
}

async function handleGallerySubmit(ev) {
  ev.preventDefault();
  const form = ev.target;
  const data = {
    imageUrl: form.querySelector('[name="imageUrl"]').value.trim(),
    order: parseInt(form.querySelector('[name="order"]').value) || 0,
  };

  try {
    await create('gallery', data);
    document.getElementById('galleryModal').classList.remove('open');
    await loadGalleryCMS();
  } catch (err) {
    console.error(err);
  }
}

async function handleGalleryDelete(id) {
  if (confirm('Delete photo?')) {
    try {
      await remove('gallery', id);
      await loadGalleryCMS();
    } catch (err) {
      console.error(err);
    }
  }
}

// ── 7. MESSAGES CMS VIEW ───────────────────────────────────────────
async function AdminMessagesView() {
  setTimeout(loadMessagesCMS, 50);

  return `
    <div>
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Messages</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">View contact submissions</p>
        </div>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Email</th><th>Snippet</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody id="messagesCMSBody">
            <tr><td colspan="6" style="text-align:center;">Loading...</td></tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- Modal -->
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

async function loadMessagesCMS() {
  try {
    cmsMessages = await getAll('contacts', { orderByField: 'createdAt', orderDir: 'desc' });
    renderMessagesCMSTable();

    document.getElementById('messageModalCloseBtn').addEventListener('click', () => document.getElementById('messageModal').classList.remove('open'));
  } catch (err) {
    console.error(err);
  }
}

function renderMessagesCMSTable() {
  const tbody = document.getElementById('messagesCMSBody');
  if (!tbody) return;

  if (cmsMessages.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No messages received.</td></tr>`;
    return;
  }

  tbody.innerHTML = cmsMessages.map((m, idx) => '<tr>' + `
      <td>${idx+1}</td>
      <td style="font-weight:600;">${m.firstName} ${m.lastName}</td>
      <td>${m.email}</td>
      <td style="max-width:15rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.message}</td>
      <td><span class="badge ${m.status === 'NEW' ? 'badge-warning' : 'badge-success'}">${m.status || 'NEW'}</span></td>
      <td>
        <button class="admin-btn admin-btn-secondary admin-btn-sm read-msg" data-id="${m.id}">Read</button>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-msg" data-id="${m.id}">Delete</button>
      </td>
    ` + '</tr>'
  ).join('');

  tbody.querySelectorAll('.read-msg').forEach(btn => {
    btn.addEventListener('click', () => openMessageModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-msg').forEach(btn => {
    btn.addEventListener('click', () => handleMessageDelete(btn.dataset.id));
  });
}

async function openMessageModal(id) {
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
      renderMessagesCMSTable();
    } catch (err) {
      console.error(err);
    }
  }
}

async function handleMessageDelete(id) {
  if (confirm('Delete message?')) {
    try {
      await remove('contacts', id);
      await loadMessagesCMS();
    } catch (err) {
      console.error(err);
    }
  }
}

// ── 8. REGISTRATIONS CMS VIEW ──────────────────────────────────────
async function AdminRegistrationsView() {
  setTimeout(loadRegistrationsCMS, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Registrations</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Approve and monitor event signups</p>
        </div>
      </div>

      <div class="admin-table-container">
        <table class="admin-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Roll No</th><th>Email</th><th>Phone</th><th>Event</th><th>Payment Details</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody id="registrationsCMSBody">
            <tr><td colspan="9" style="text-align:center;">Loading...</td></tr>
          </tbody>
        </table>
      </div>
    </main>
  `;
}

async function loadRegistrationsCMS() {
  try {
    cmsRegistrations = await getAll('registrations', { orderByField: 'createdAt', orderDir: 'desc' });
    renderRegistrationsCMSTable();
  } catch (err) {
    console.error(err);
  }
}

function renderRegistrationsCMSTable() {
  const tbody = document.getElementById('registrationsCMSBody');
  if (!tbody) return;

  if (cmsRegistrations.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">No signups yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = cmsRegistrations.map((r, idx) => {
    const isApp = r.status === 'APPROVED';
    const isPaid = Boolean(r.isPaidEvent || (r.ticketPrice && parseFloat(r.ticketPrice) > 0));
    const payBadge = isPaid
      ? `<span class="badge ${r.paymentStatus === 'PAID' ? 'badge-success' : 'badge-warning'}">₹${r.ticketPrice} Paid</span>`
      : `<span class="badge" style="background:rgba(255,255,255,0.1);color:#a3a3a3;">Free Entry</span>`;
    
    const utrInfo = isPaid && r.utrNumber
      ? `<div style="font-size:0.75rem;margin-top:0.25rem;font-family:monospace;color:#fbbf24;">UTR: ${r.utrNumber}</div>` +
        (r.screenshotUrl ? `<div style="margin-top:0.25rem;"><a href="${r.screenshotUrl}" target="_blank" style="color:#60a5fa;font-size:0.75rem;text-decoration:underline;">View Screenshot</a></div>` : '')
      : '';

    return '<tr>' + `
        <td>${idx+1}</td>
        <td style="font-weight:600;">${r.name}${r.year ? `<br><small style="color:#60a5fa;font-size:0.65rem;">${r.year} · ${r.branch || ''} · ${r.college || ''}</small>` : ''}${r.teamName ? `<br><small style="color:var(--admin-primary);font-weight:500;white-space:nowrap;">Team: ${r.teamName}</small>` : ''}${r.teamMembers ? `<br><small style="color:var(--admin-text-muted);font-weight:400;font-size:0.7rem;display:block;max-width:200px;overflow:hidden;text-overflow:ellipsis;">Members: ${r.teamMembers}</small>` : ''}${r.customResponses ? `<br><small style="color:#a78bfa;font-size:0.65rem;display:block;max-width:250px;overflow:hidden;text-overflow:ellipsis;" title="${Object.entries(r.customResponses).map(([k,v]) => k+': '+v).join(', ')}">${Object.entries(r.customResponses).map(([k,v]) => k+': '+v).join(' | ')}</small>` : ''}</td>
        <td>${r.studentId || 'N/A'}</td>
        <td>${r.email}</td>
        <td>${r.phone || 'N/A'}</td>
        <td>${r.eventTitle || 'Event'}</td>
        <td>${payBadge}${utrInfo}</td>
        <td><span class="badge ${isApp ? 'badge-success' : 'badge-warning'}">${r.status || 'PENDING'}</span></td>
        <td>
          ${!isApp ? `<button class="admin-btn admin-btn-primary admin-btn-sm approve-reg" data-id="${r.id}">Verify &amp; Approve</button>` : ''}
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-reg" data-id="${r.id}">Delete</button>
        </td>
      ` + '</tr>';
  }).join('');

  tbody.querySelectorAll('.approve-reg').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await update('registrations', btn.dataset.id, { status: 'APPROVED', paymentStatus: 'PAID' });
        await loadRegistrationsCMS();
      } catch (err) {
        console.error(err);
      }
    });
  });

  tbody.querySelectorAll('.delete-reg').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete registration?')) {
        try {
          await remove('registrations', btn.dataset.id);
          await loadRegistrationsCMS();
        } catch (err) {
          console.error(err);
        }
      }
    });
  });
}

// ── 9. HOMEPAGE CMS VIEW ───────────────────────────────────────────
async function AdminHomepageView() {
  setTimeout(loadHomepageCMS, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Edit Homepage</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Edit hero slogan and advisors list</p>
        </div>
      </div>

      <form id="cmsHomepageForm" style="max-width:48rem;padding-bottom:4rem;" class="space-y-6">
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <h3 class="font-display font-bold text-white mb-4" style="color:var(--admin-primary);">Hero Copy</h3>
          <div class="form-group"><label>Hero Title *</label><input type="text" id="hTitle" required></div>
          <div class="form-group"><label>Hero Subtitle *</label><textarea id="hSubtitle" rows="2" required></textarea></div>
        </div>

        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 class="font-display font-bold text-white" style="margin-bottom:0;color:var(--admin-primary);">Institutional Leaders</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addLeadBtn">+ Add</button>
          </div>
          <div id="leadsContainer"></div>
        </div>

        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 class="font-display font-bold text-white" style="margin-bottom:0;color:var(--admin-primary);">Faculty Advisors</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addFacBtn">+ Add</button>
          </div>
          <div id="facContainer"></div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="submit" class="admin-btn admin-btn-primary">Save Homepage Details</button>
        </div>
      </form>
    </main>
  `;
}

async function loadHomepageCMS() {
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

    document.getElementById('cmsHomepageForm').addEventListener('submit', handleHomepageSave);
  } catch (err) {
    console.error(err);
  }
}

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

async function handleHomepageSave(ev) {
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
    alert('Homepage updated!');
  } catch (err) {
    console.error(err);
  }
}

// ── 10. ABOUT CMS VIEW ─────────────────────────────────────────────
async function AdminAboutView() {
  setTimeout(loadAboutCMS, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Edit About</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Edit statistics and timeline milestones</p>
        </div>
      </div>

      <form id="cmsAboutForm" style="max-width:48rem;padding-bottom:4rem;" class="space-y-6">
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 class="font-display font-bold text-white" style="margin-bottom:0;color:var(--admin-primary);">Incubation Stats</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addStatBtn">+ Add</button>
          </div>
          <div id="statsContainer"></div>
        </div>

        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
            <h3 class="font-display font-bold text-white" style="margin-bottom:0;color:var(--admin-primary);">Milestone Timeline</h3>
            <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" id="addMilestoneBtn">+ Add</button>
          </div>
          <div id="milestonesContainer"></div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="submit" class="admin-btn admin-btn-primary">Save About Content</button>
        </div>
      </form>
    </main>
  `;
}

async function loadAboutCMS() {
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

    document.getElementById('cmsAboutForm').addEventListener('submit', handleAboutSave);
  } catch (err) {
    console.error(err);
  }
}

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

async function handleAboutSave(ev) {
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
    alert('About content saved!');
  } catch (err) {
    console.error(err);
  }
}

// ── 11. SETTINGS CMS VIEW ──────────────────────────────────────────
async function AdminSettingsView() {
  setTimeout(loadSettingsCMS, 50);

  return `
    <main class="admin-main">
      <div class="admin-header">
        <div>
          <h1 class="admin-title">Settings</h1>
          <p style="color:var(--admin-text-muted);font-size:0.875rem;margin-top:0.25rem;">Configure global logos and social channels</p>
        </div>
      </div>

      <form id="cmsSettingsForm" style="max-width:36rem;" class="space-y-6">
        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <h3 class="font-display font-bold text-white mb-4" style="color:var(--admin-primary);">Branding</h3>
          <div class="form-group"><label>Logo URL</label><input type="text" id="setLogo"></div>
        </div>

        <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;padding:2rem;">
          <h3 class="font-display font-bold text-white mb-4" style="color:var(--admin-primary);">Social Networks</h3>
          <div class="form-group"><label>Instagram Link</label><input type="url" id="setInsta"></div>
          <div class="form-group"><label>LinkedIn Link</label><input type="url" id="setLinkedin"></div>
          <div class="form-group"><label>College Web Link</label><input type="url" id="setCollege"></div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="submit" class="admin-btn admin-btn-primary">Save Settings</button>
        </div>
      </form>
    </main>
  `;
}

async function loadSettingsCMS() {
  try {
    cmsSettings = await getSiteContent('settings') || { logoUrl: '', socialInsta:'', socialLinkedin:'', collegeWeb:'' };

    document.getElementById('setLogo').value = cmsSettings.logoUrl || '';
    document.getElementById('setInsta').value = cmsSettings.socialInsta || '';
    document.getElementById('setLinkedin').value = cmsSettings.socialLinkedin || '';
    document.getElementById('setCollege').value = cmsSettings.collegeWeb || '';

    document.getElementById('cmsSettingsForm').addEventListener('submit', handleSettingsSave);
  } catch (err) {
    console.error(err);
  }
}

async function handleSettingsSave(ev) {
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
  } catch (err) {
    console.error(err);
  }
}

// ── Exports ────────────────────────────────────────────────────────
export {
  AdminLoginView, AdminDashboardView, AdminEventsView, AdminBlogsView,
  AdminTeamView, AdminGalleryView, AdminMessagesView, AdminRegistrationsView,
  AdminHomepageView, AdminAboutView, AdminSettingsView
};
