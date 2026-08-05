/* ======================================================================
   Blog Page Logic — List Articles, Collapsible Content Views
   ====================================================================== */

import { Icons, initScrollReveal } from './app.js';
import { getAll } from './firebase-config.js';

let blogPosts = [];
let expandedId = null;

// ── Render Blog Posts ──────────────────────────────────────────────

function renderBlogPosts() {
  const container = document.getElementById('blogListContainer');
  if (!container) return;

  if (blogPosts.length === 0) {
    container.innerHTML = `<p style="color:#737373;text-align:center;padding:4rem 0;">No articles published yet. Check back soon!</p>`;
    return;
  }

  container.innerHTML = blogPosts.map((post) => {
    const isExpanded = expandedId === post.id;

    return `
      <div class="blog-item-card glass-card reveal ${isExpanded ? 'expanded' : ''}" id="blog-card-${post.id}" style="border-radius:1.5rem;overflow:hidden;margin-bottom:2rem;position:relative;cursor:pointer;">
        
        <div style="display:flex;flex-direction:column;min-height:${isExpanded ? '30rem' : '16rem'};@media(min-width:768px){flex-direction:row;}">
          
          <!-- Image Portion -->
          <div class="blog-img-part" style="position:relative;flex:1;min-height:14rem;overflow:hidden;">
            <img src="${post.img || post.coverImage || 'images/gallery/gallery-1.jpg'}" alt="${post.title}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.7s;">
            <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.3), transparent);pointer-events:none;"></div>
            
            <span style="position:absolute;top:1rem;left:1rem;background:#fff;color:#000;font-size:0.6875rem;font-weight:700;padding:0.25rem 0.75rem;border-radius:9999px;text-transform:uppercase;z-index:10;">
              ${post.category || 'Article'}
            </span>
            
            <div class="glass-corner">${Icons.arrowUpRight}</div>

            <!-- Collapsed Title Overlay -->
            <div class="collapsed-title-overlay" style="position:absolute;bottom:1.5rem;left:1.5rem;right:1.5rem;z-index:10;pointer-events:none;display:${isExpanded ? 'none' : 'block'};">
              <h3 class="font-display font-bold text-white" style="font-size:clamp(1.25rem, 3vw, 1.75rem);line-height:1.2;margin-bottom:0.5rem;">${post.title}</h3>
              <div style="display:flex;align-items:center;gap:0.75rem;font-size:0.75rem;color:#d4d4d4;">
                <span style="display:flex;align-items:center;gap:0.25rem;">${Icons.calendar} ${post.date}</span>
                <span style="width:4px;height:4px;border-radius:50%;background:#d4d4d4;"></span>
                <span style="display:flex;align-items:center;gap:0.25rem;">${Icons.clock} ${post.readTime || '5 min read'}</span>
              </div>
            </div>
          </div>

          <!-- Expanded Article Body Portion -->
          <div class="blog-body-part" style="display:${isExpanded ? 'flex' : 'none'};flex:1;flex-direction:column;justify-content:space-between;padding:2rem;background:#050505;border-top:1px solid rgba(255,255,255,0.1);@media(min-width:768px){border-top:none;border-left:1px solid rgba(255,255,255,0.1);};z-index:10;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:1rem;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:1.5rem;font-size:0.75rem;color:#a3a3a3;">
                <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
                  <span style="display:flex;align-items:center;gap:0.25rem;">${Icons.calendar} ${post.date}</span>
                  <span style="display:flex;align-items:center;gap:0.25rem;">🧑 ${post.author || 'E-Cell Team'}</span>
                  <span style="display:flex;align-items:center;gap:0.25rem;">${Icons.clock} ${post.readTime || '5 min read'}</span>
                </div>
                <button class="close-article-btn" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:600;text-transform:uppercase;">Close ✕</button>
              </div>

              <h2 class="font-display font-bold text-white" style="font-size:1.75rem;line-height:1.3;margin-bottom:1.5rem;">${post.title}</h2>
              
              <div style="color:#cbd5e1;font-size:0.875rem;line-height:1.625;max-height:22rem;overflow-y:auto;padding-right:0.5rem;margin-bottom:1.5rem;">
                ${post.content ? post.content.map(p => `<p style="margin-bottom:1rem;">${p}</p>`).join('') : `<p>${post.excerpt}</p>`}
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:1rem;border-top:1px solid rgba(255,255,255,0.1);font-size:0.75rem;color:#737373;">
              <span style="font-family:monospace;text-transform:uppercase;letter-spacing:0.05em;color:#fff;">🔖 ${post.category || 'Article'}</span>
              <button class="close-article-btn-footer" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:600;text-transform:uppercase;">Close Article ↑</button>
            </div>
          </div>

        </div>

      </div>
    `;
  }).join('');

  // Attach Event Handlers
  blogPosts.forEach((post) => {
    const card = document.getElementById(`blog-card-${post.id}`);
    if (!card) return;

    const imgPart = card.querySelector('.blog-img-part');
    const bodyPart = card.querySelector('.blog-body-part');
    const closeBtns = card.querySelectorAll('.close-article-btn, .close-article-btn-footer');

    imgPart.addEventListener('click', () => {
      // Close any other open articles
      document.querySelectorAll('.blog-body-part').forEach(el => {
        el.style.display = 'none';
        const p = el.closest('.blog-item-card');
        p.querySelector('.collapsed-title-overlay').style.display = 'block';
        p.querySelector('img').style.transform = '';
      });

      // Expand current article
      expandedId = post.id;
      bodyPart.style.display = 'flex';
      imgPart.querySelector('.collapsed-title-overlay').style.display = 'none';
      imgPart.querySelector('img').style.transform = 'scale(1.03)';
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    closeBtns.forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        expandedId = null;
        bodyPart.style.display = 'none';
        imgPart.querySelector('.collapsed-title-overlay').style.display = 'block';
        imgPart.querySelector('img').style.transform = '';
      });
    });
  });
}

// ── Load Data from Firebase ────────────────────────────────────────

async function loadBlogData() {
  try {
    const res = await getAll('blogs', { orderByField: 'createdAt', orderDir: 'desc' });
    blogPosts = res.map((b, idx) => ({
      id: b.id || idx + 1,
      title: b.title,
      category: b.category || 'Insights',
      date: new Date(b.publishedAt || b.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      readTime: b.readTime || '5 min read',
      author: b.authorName || 'E-Cell Team',
      excerpt: b.excerpt || '',
      content: [b.content],
      img: b.coverImage || 'images/gallery/gallery-1.jpg',
    }));

    renderBlogPosts();
  } catch (err) {
    console.error('Failed to load blog data:', err);
  } finally {
    initScrollReveal();
  }
}

// ── Initialize ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadBlogData();
});
