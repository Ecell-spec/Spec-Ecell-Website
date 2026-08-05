/* ======================================================================
   Admin CMS — Edit Homepage Content Logic
   ====================================================================== */

import { getSiteContent, setSiteContent } from '../../js/firebase-config.js';

let homepageContent = null;

// Populate fields
function populateForm() {
  if (!homepageContent) return;

  const hero = homepageContent.hero || {};
  document.getElementById('heroTitle').value = hero.title || '';
  document.getElementById('heroSubtitle').value = hero.subtitle || '';
  document.getElementById('heroCtaText').value = hero.ctaText || '';
  document.getElementById('heroCtaLink').value = hero.ctaLink || '';
  document.getElementById('heroBgUrl').value = hero.backgroundImageUrl || '';

  // Render leadership list
  renderLeadership();

  // Render faculty list
  renderFaculty();
}

function renderLeadership() {
  const container = document.getElementById('leadershipListContainer');
  const items = homepageContent.leadership || [];

  if (items.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);font-size:0.75rem;padding:1rem 0;">No leadership members registered. Click "Add" below.</p>`;
    return;
  }

  container.innerHTML = items.map((l, idx) => `
    <div style="background:rgba(255,255,255,0.02);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;display:grid;grid-template-columns:1fr 1fr;gap:1rem;position:relative;">
      <button type="button" class="remove-lead-btn" data-idx="${idx}" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;font-weight:bold;">✕</button>
      <div class="form-group" style="margin-bottom:0;">
        <label>Name</label>
        <input type="text" class="lead-name" value="${l.name || ''}" placeholder="e.g. Dr. Ramesh Kumar">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Role</label>
        <input type="text" class="lead-role" value="${l.role || ''}" placeholder="e.g. Chairman / Director">
      </div>
      <div class="form-group" style="margin-bottom:0;grid-column:span 2;">
        <label>Photo URL</label>
        <input type="text" class="lead-photo" value="${l.photoUrl || ''}" placeholder="e.g. images/support/support-1.jpg">
      </div>
    </div>
  `).join('');

  // Attach delete buttons
  container.querySelectorAll('.remove-lead-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      homepageContent.leadership.splice(idx, 1);
      renderLeadership();
    });
  });
}

function renderFaculty() {
  const container = document.getElementById('facultyListContainer');
  const items = homepageContent.faculty || [];

  if (items.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);font-size:0.75rem;padding:1rem 0;">No faculty advisors registered. Click "Add" below.</p>`;
    return;
  }

  container.innerHTML = items.map((f, idx) => `
    <div style="background:rgba(255,255,255,0.02);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;display:grid;grid-template-columns:1fr 1fr;gap:1rem;position:relative;">
      <button type="button" class="remove-faculty-btn" data-idx="${idx}" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;font-weight:bold;">✕</button>
      <div class="form-group" style="margin-bottom:0;">
        <label>Name</label>
        <input type="text" class="fac-name" value="${f.name || ''}" placeholder="e.g. Prof. Sita Devi">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Role / Position</label>
        <input type="text" class="fac-role" value="${f.role || f.title || ''}" placeholder="e.g. Faculty Advisor / Mentor">
      </div>
      <div class="form-group" style="margin-bottom:0;grid-column:span 2;">
        <label>Photo URL</label>
        <input type="text" class="fac-photo" value="${f.photoUrl || ''}" placeholder="e.g. images/support/faculty-1.jpg">
      </div>
    </div>
  `).join('');

  // Attach delete buttons
  container.querySelectorAll('.remove-faculty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      homepageContent.faculty.splice(idx, 1);
      renderFaculty();
    });
  });
}

// Read inputs from DOM back into homepageContent structure
function syncContentData() {
  homepageContent.hero = {
    title: document.getElementById('heroTitle').value.trim(),
    subtitle: document.getElementById('heroSubtitle').value.trim(),
    ctaText: document.getElementById('heroCtaText').value.trim(),
    ctaLink: document.getElementById('heroCtaLink').value.trim(),
    backgroundImageUrl: document.getElementById('heroBgUrl').value.trim(),
  };

  // Sync Leadership List
  const leadContainers = document.querySelectorAll('#leadershipListContainer > div');
  homepageContent.leadership = Array.from(leadContainers).map(div => ({
    name: div.querySelector('.lead-name').value.trim(),
    role: div.querySelector('.lead-role').value.trim(),
    photoUrl: div.querySelector('.lead-photo').value.trim(),
  }));

  // Sync Faculty List
  const facContainers = document.querySelectorAll('#facultyListContainer > div');
  homepageContent.faculty = Array.from(facContainers).map(div => ({
    name: div.querySelector('.fac-name').value.trim(),
    role: div.querySelector('.fac-role').value.trim(),
    title: div.querySelector('.fac-role').value.trim(),
    photoUrl: div.querySelector('.fac-photo').value.trim(),
  }));
}

// Handle Form Submit
async function handleSubmit(e) {
  e.preventDefault();
  syncContentData();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving Content...';

  try {
    await setSiteContent('homepage', homepageContent);
    alert('Homepage content updated successfully!');
  } catch (err) {
    console.error('Error saving homepage details:', err);
    alert('Failed to update homepage content.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Homepage Details';
  }
}

// Load Content
async function loadContent() {
  homepageContent = await getSiteContent('homepage') || {
    hero: {},
    leadership: [],
    faculty: [],
    faq: [],
  };
  populateForm();
}

document.addEventListener('DOMContentLoaded', () => {
  loadContent();

  document.getElementById('addLeadBtn').addEventListener('click', () => {
    if (!homepageContent.leadership) homepageContent.leadership = [];
    homepageContent.leadership.push({ name: '', role: '', photoUrl: '' });
    renderLeadership();
  });

  document.getElementById('addFacultyBtn').addEventListener('click', () => {
    if (!homepageContent.faculty) homepageContent.faculty = [];
    homepageContent.faculty.push({ name: '', role: '', photoUrl: '' });
    renderFaculty();
  });

  document.getElementById('homepageContentForm').addEventListener('submit', handleSubmit);
});
