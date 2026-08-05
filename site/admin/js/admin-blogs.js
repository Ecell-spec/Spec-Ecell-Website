/* ======================================================================
   Admin CMS — Blogs Section CRUD Logic
   ====================================================================== */

import { getAll, create, update, remove } from '../../js/firebase-config.js';

let blogs = [];
let editId = null;

// Render table list
function renderBlogsTable() {
  const tbody = document.getElementById('blogsTableBody');
  if (!tbody) return;

  if (blogs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--admin-text-muted);">No blog posts found. Click "Add Blog Post" to create one.</td></tr>`;
    return;
  }

  tbody.innerHTML = blogs.map((blog, index) => {
    const isPub = blog.status === 'PUBLISHED' || blog.status === 'Published';
    const badgeClass = isPub ? 'badge-success' : 'badge-warning';
    return `
      <tr>
        <td>${index + 1}</td>
        <td style="font-weight:600;color:#fff;">${blog.title}</td>
        <td>${blog.authorName || 'N/A'}</td>
        <td>${blog.category || 'N/A'}</td>
        <td><span class="badge ${badgeClass}">${blog.status || 'DRAFT'}</span></td>
        <td>
          <button class="admin-btn admin-btn-secondary admin-btn-sm edit-btn" data-id="${blog.id}">Edit</button>
          <button class="admin-btn admin-btn-danger admin-btn-sm delete-btn" data-id="${blog.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join('');

  // Attach button event listeners
  tbody.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });

  tbody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id));
  });
}

// Open modal for Create/Edit
function openModal(id = null) {
  editId = id;
  const modal = document.getElementById('blogModal');
  const title = document.getElementById('modalTitle');
  const form = document.getElementById('blogForm');

  modal.classList.add('open');

  if (id) {
    title.textContent = 'Edit Blog Post';
    const blog = blogs.find(b => b.id === id);
    if (blog) {
      form.querySelector('[name="title"]').value = blog.title || '';
      form.querySelector('[name="category"]').value = blog.category || '';
      form.querySelector('[name="authorName"]').value = blog.authorName || '';
      form.querySelector('[name="readTime"]').value = blog.readTime || '';
      form.querySelector('[name="status"]').value = blog.status || 'DRAFT';
      form.querySelector('[name="coverImage"]').value = blog.coverImage || '';
      form.querySelector('[name="excerpt"]').value = blog.excerpt || '';
      form.querySelector('[name="content"]').value = blog.content || '';
    }
  } else {
    title.textContent = 'Add Blog Post';
    form.reset();
  }
}

// Close Modal
function closeModal() {
  document.getElementById('blogModal').classList.remove('open');
  editId = null;
}

// Handle Form Submit
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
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

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving...';

  try {
    if (editId) {
      await update('blogs', editId, data);
    } else {
      await create('blogs', data);
    }
    closeModal();
    await loadBlogs();
  } catch (err) {
    console.error('Error saving blog post:', err);
    alert('Failed to save blog post.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Post';
  }
}

// Handle Delete
async function handleDelete(id) {
  if (confirm('Are you sure you want to delete this blog post? This action cannot be undone.')) {
    try {
      await remove('blogs', id);
      await loadBlogs();
    } catch (err) {
      console.error('Error deleting blog post:', err);
      alert('Failed to delete blog post.');
    }
  }
}

// Load Blogs
async function loadBlogs() {
  blogs = await getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' });
  renderBlogsTable();
}

document.addEventListener('DOMContentLoaded', () => {
  loadBlogs();

  document.getElementById('addBlogBtn').addEventListener('click', () => openModal());
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('blogForm').addEventListener('submit', handleSubmit);
});
