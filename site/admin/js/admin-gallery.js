/* ======================================================================
   Admin CMS — Gallery Section CRUD Logic
   ====================================================================== */

import { getAll, create, remove } from '../../js/firebase-config.js';

let galleryItems = [];

// Render gallery items as a grid of cards with delete buttons
function renderGalleryGrid() {
  const container = document.getElementById('galleryGridContainer');
  if (!container) return;

  if (galleryItems.length === 0) {
    container.innerHTML = `<p style="color:var(--admin-text-muted);text-align:center;width:100%;grid-column:span 4;padding:4rem 0;">No gallery items found. Click "Add Photo" to upload one.</p>`;
    return;
  }

  container.innerHTML = galleryItems.map((item) => `
    <div style="background:var(--admin-card);border:1px solid var(--admin-border);border-radius:1rem;overflow:hidden;position:relative;display:flex;flex-direction:column;">
      <div style="aspect-ratio:4/3;overflow:hidden;background:#000;">
        <img src="${item.imageUrl || item}" alt="Gallery item" style="width:100%;height:100%;object-fit:cover;">
      </div>
      <div style="padding:1rem;display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.01);">
        <span style="font-size:0.6875rem;font-family:monospace;color:var(--admin-text-muted);text-overflow:ellipsis;overflow:hidden;white-space:nowrap;max-width:10rem;">Order: ${item.order ?? 'N/A'}</span>
        <button class="admin-btn admin-btn-danger admin-btn-sm delete-btn" data-id="${item.id}">Delete</button>
      </div>
    </div>
  `).join('');

  // Attach button event listeners
  container.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id));
  });
}

// Close Modal
function closeModal() {
  document.getElementById('galleryModal').classList.remove('open');
}

// Handle Form Submit
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const data = {
    imageUrl: form.querySelector('[name="imageUrl"]').value.trim(),
    order: parseInt(form.querySelector('[name="order"]').value) || 0,
  };

  if (!data.imageUrl) {
    alert('Please enter a valid image URL.');
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Uploading...';

  try {
    await create('gallery', data);
    closeModal();
    await loadGallery();
  } catch (err) {
    console.error('Error uploading gallery item:', err);
    alert('Failed to upload gallery item.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Add Photo';
  }
}

// Handle Delete
async function handleDelete(id) {
  if (confirm('Are you sure you want to delete this gallery item?')) {
    try {
      await remove('gallery', id);
      await loadGallery();
    } catch (err) {
      console.error('Error deleting gallery item:', err);
      alert('Failed to delete gallery item.');
    }
  }
}

// Load Gallery
async function loadGallery() {
  galleryItems = await getAll('gallery', { orderByField: 'order' });
  renderGalleryGrid();
}

document.addEventListener('DOMContentLoaded', () => {
  loadGallery();

  document.getElementById('addPhotoBtn').addEventListener('click', () => {
    document.getElementById('galleryModal').classList.add('open');
    document.getElementById('galleryForm').reset();
  });
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('galleryForm').addEventListener('submit', handleSubmit);
});
