/* ======================================================================
   Admin CMS — Settings Logic
   ====================================================================== */

import { getSiteContent, setSiteContent } from '../../js/firebase-config.js';

let settings = null;

// Populate fields
function populateForm() {
  if (!settings) return;

  document.getElementById('logoUrl').value = settings.logoUrl || '';
  document.getElementById('socialInsta').value = settings.socialInsta || '';
  document.getElementById('socialLinkedin').value = settings.socialLinkedin || '';
  document.getElementById('collegeWeb').value = settings.collegeWeb || '';
}

// Handle Form Submit
async function handleSubmit(e) {
  e.preventDefault();
  const data = {
    logoUrl: document.getElementById('logoUrl').value.trim(),
    socialInsta: document.getElementById('socialInsta').value.trim(),
    socialLinkedin: document.getElementById('socialLinkedin').value.trim(),
    collegeWeb: document.getElementById('collegeWeb').value.trim(),
  };

  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    await setSiteContent('settings', data);
    alert('Settings updated successfully!');
  } catch (err) {
    console.error('Error saving settings:', err);
    alert('Failed to save settings.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Settings';
  }
}

// Load
async function loadSettings() {
  settings = await getSiteContent('settings') || {
    logoUrl: 'images/logo.png',
    socialInsta: 'https://www.instagram.com/ecell.spec/',
    socialLinkedin: 'https://www.linkedin.com/in/e-cell-spec-ba8600379',
    collegeWeb: 'https://www.spechyd.ac.in/',
  };
  populateForm();
}

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  document.getElementById('settingsForm').addEventListener('submit', handleSubmit);
});
