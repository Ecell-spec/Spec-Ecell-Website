/* ======================================================================
   Admin CMS — Edit About Content Logic
   ====================================================================== */

import { getSiteContent, setSiteContent } from '../../js/firebase-config.js';

let aboutContent = null;

// Populate fields
function populateForm() {
  if (!aboutContent) return;

  // Render core pillars
  renderPillars();

  // Render statistics
  renderStats();

  // Render milestones
  renderMilestones();
}

function renderPillars() {
  const container = document.getElementById('pillarsContainer');
  const items = aboutContent.corePillars || [];

  if (items.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);font-size:0.75rem;padding:1rem 0;">No pillars defined. Click "Add Pillar" below.</p>`;
    return;
  }

  container.innerHTML = items.map((p, idx) => `
    <div style="background:rgba(255,255,255,0.02);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;position:relative;">
      <button type="button" class="remove-pillar-btn" data-idx="${idx}" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;font-weight:bold;">✕</button>
      <div class="form-group">
        <label>Pillar Title</label>
        <input type="text" class="pillar-title" value="${p.title || ''}" placeholder="e.g. Vision & Mission">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Description / Objective</label>
        <textarea class="pillar-desc" rows="2" placeholder="Explain the key goals of this pillar.">${p.description || p.desc || ''}</textarea>
      </div>
    </div>
  `).join('');

  // Attach delete buttons
  container.querySelectorAll('.remove-pillar-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      aboutContent.corePillars.splice(idx, 1);
      renderPillars();
    });
  });
}

function renderStats() {
  const container = document.getElementById('statsContainer');
  const items = aboutContent.statistics || [];

  if (items.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);font-size:0.75rem;padding:1rem 0;">No stats defined. Click "Add Stat" below.</p>`;
    return;
  }

  container.innerHTML = items.map((s, idx) => `
    <div style="background:rgba(255,255,255,0.02);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;display:grid;grid-template-columns:1fr 1fr;gap:1rem;position:relative;">
      <button type="button" class="remove-stat-btn" data-idx="${idx}" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;font-weight:bold;">✕</button>
      <div class="form-group" style="margin-bottom:0;">
        <label>Value / Number</label>
        <input type="text" class="stat-value" value="${s.value || ''}" placeholder="e.g. 15+ or ₹50L+">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label>Label</label>
        <input type="text" class="stat-label" value="${s.label || ''}" placeholder="e.g. Incubated Startups">
      </div>
    </div>
  `).join('');

  // Attach delete buttons
  container.querySelectorAll('.remove-stat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      aboutContent.statistics.splice(idx, 1);
      renderStats();
    });
  });
}

function renderMilestones() {
  const container = document.getElementById('milestonesContainer');
  const items = aboutContent.milestones || [];

  if (items.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);font-size:0.75rem;padding:1rem 0;">No timeline milestones registered. Click "Add Milestone" below.</p>`;
    return;
  }

  container.innerHTML = items.map((m, idx) => `
    <div style="background:rgba(255,255,255,0.02);border:1px solid var(--admin-border);border-radius:0.75rem;padding:1rem;margin-bottom:1rem;position:relative;">
      <button type="button" class="remove-milestone-btn" data-idx="${idx}" style="position:absolute;top:0.5rem;right:0.5rem;background:none;border:none;color:var(--admin-danger);cursor:pointer;font-weight:bold;">✕</button>
      <div class="grid grid-cols-3 gap-4">
        <div class="form-group" style="grid-column:span 1;">
          <label>Year</label>
          <input type="text" class="milestone-year" value="${m.year || ''}" placeholder="e.g. 2022">
        </div>
        <div class="form-group" style="grid-column:span 2;">
          <label>Milestone Title</label>
          <input type="text" class="milestone-title" value="${m.title || ''}" placeholder="e.g. Cohort 1.0 launched">
        </div>
      </div>
      <div class="form-group" style="margin-bottom:0;margin-top:1rem;">
        <label>Details</label>
        <textarea class="milestone-desc" rows="2" placeholder="Briefly detail this milestone...">${m.description || m.desc || ''}</textarea>
      </div>
    </div>
  `).join('');

  // Attach delete buttons
  container.querySelectorAll('.remove-milestone-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      aboutContent.milestones.splice(idx, 1);
      renderMilestones();
    });
  });
}

// Sync DOM data back to object
function syncContentData() {
  // Sync Pillars
  const pillarDivs = document.querySelectorAll('#pillarsContainer > div');
  aboutContent.corePillars = Array.from(pillarDivs).map(div => ({
    title: div.querySelector('.pillar-title').value.trim(),
    description: div.querySelector('.pillar-desc').value.trim(),
  }));

  // Sync Stats
  const statDivs = document.querySelectorAll('#statsContainer > div');
  aboutContent.statistics = Array.from(statDivs).map(div => ({
    value: div.querySelector('.stat-value').value.trim(),
    label: div.querySelector('.stat-label').value.trim(),
  }));

  // Sync Milestones
  const milestoneDivs = document.querySelectorAll('#milestonesContainer > div');
  aboutContent.milestones = Array.from(milestoneDivs).map(div => ({
    year: div.querySelector('.milestone-year').value.trim(),
    title: div.querySelector('.milestone-title').value.trim(),
    description: div.querySelector('.milestone-desc').value.trim(),
  }));
}

// Form Submit
async function handleSubmit(e) {
  e.preventDefault();
  syncContentData();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving Content...';

  try {
    await setSiteContent('about', aboutContent);
    alert('About content updated successfully!');
  } catch (err) {
    console.error('Error saving about details:', err);
    alert('Failed to update about content.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save About Page Content';
  }
}

// Load
async function loadContent() {
  aboutContent = await getSiteContent('about') || {
    corePillars: [],
    statistics: [],
    milestones: [],
  };
  populateForm();
}

document.addEventListener('DOMContentLoaded', () => {
  loadContent();

  document.getElementById('addPillarBtn').addEventListener('click', () => {
    if (!aboutContent.corePillars) aboutContent.corePillars = [];
    aboutContent.corePillars.push({ title: '', description: '' });
    renderPillars();
  });

  document.getElementById('addStatBtn').addEventListener('click', () => {
    if (!aboutContent.statistics) aboutContent.statistics = [];
    aboutContent.statistics.push({ value: '', label: '' });
    renderStats();
  });

  document.getElementById('addMilestoneBtn').addEventListener('click', () => {
    if (!aboutContent.milestones) aboutContent.milestones = [];
    aboutContent.milestones.push({ year: '', title: '', description: '' });
    renderMilestones();
  });

  document.getElementById('aboutContentForm').addEventListener('submit', handleSubmit);
});
