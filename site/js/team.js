/* ======================================================================
   Team Page Logic — Interactive Department-Wise Member Grids
   ====================================================================== */

import { getAll } from './firebase-config.js';

let teamDepartments = [];
let hoveredIndex = 0;

// ── Render Member Grid in Desktop Box ──────────────────────────────

function renderMemberGrid(members, container) {
  if (!container) return;
  const count = members.length;

  if (count === 0) {
    container.innerHTML = '';
    return;
  }

  if (count === 1) {
    container.innerHTML = `
      <img src="${members[0].img}" alt="${members[0].name}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(100%);transition:opacity 0.7s;animation:fadeIn 0.5s forwards;">
    `;
    return;
  }

  if (count === 2) {
    container.innerHTML = `
      <div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;gap:0.25rem;animation:fadeIn 0.5s forwards;">
        ${members.map(m => `<img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`).join('')}
      </div>
    `;
    return;
  }

  if (count === 3) {
    container.innerHTML = `
      <div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:0.25rem;animation:fadeIn 0.5s forwards;">
        <img src="${members[0].img}" alt="${members[0].name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);grid-column:span 2;">
        <img src="${members[1].img}" alt="${members[1].name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">
        <img src="${members[2].img}" alt="${members[2].name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">
      </div>
    `;
    return;
  }

  // count >= 4
  container.innerHTML = `
    <div style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:0.25rem;animation:fadeIn 0.5s forwards;">
      ${members.slice(0,4).map(m => `<img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`).join('')}
    </div>
  `;
}

// ── Render Team UI ─────────────────────────────────────────────────

function renderTeamUI() {
  const listContainer = document.getElementById('departmentsList');
  const desktopGrid = document.getElementById('desktopMemberGrid');
  const deptTitle = document.getElementById('deptTitleOverlay');
  const deptCount = document.getElementById('deptCountOverlay');

  if (!listContainer) return;

  if (teamDepartments.length === 0) {
    listContainer.innerHTML = `<p style="color:#737373;padding:4rem 0;">No team members registered yet.</p>`;
    return;
  }

  // Populate names list on left
  listContainer.innerHTML = teamDepartments.map((team, idx) => {
    const activeClass = hoveredIndex === idx ? 'opacity-100' : 'opacity-40';
    
    // Create inline images for mobile
    let mobileImagesHtml = '';
    if (team.count === 1) {
      mobileImagesHtml = `<img src="${team.members[0].img}" alt="${team.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`;
    } else {
      const gridClass = team.count === 2 ? 'grid-cols-2' : team.count === 3 ? 'grid-cols-3' : 'grid-cols-2';
      mobileImagesHtml = `
        <div class="grid ${gridClass}" style="height:100%;gap:0.25rem;">
          ${team.members.map(m => `<img src="${m.img}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;filter:grayscale(100%);">`).join('')}
        </div>
      `;
    }

    return `
      <div class="team-dept-row group ${activeClass}" data-idx="${idx}" style="cursor:pointer;padding-bottom:1.5rem;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;gap:1.5rem;transition:opacity 0.3s;">
        <span style="font-family:monospace;font-size:0.875rem;color:#737373;width:2rem;margin-top:0.375rem;">${(idx + 1).toString().padStart(2, '0')}</span>
        <div style="flex:1;">
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <h2 class="font-display font-bold text-white dept-hover-translate" style="font-size:clamp(1.25rem, 3vw, 1.75rem);transition:transform 0.5s;">${team.name}</h2>
            <span class="text-xs font-mono text-neutral-500 dept-hover-translate" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:9999px;padding:0.125rem 0.625rem;transition:transform 0.5s;">×${team.count}</span>
          </div>
          <span class="text-xs uppercase tracking-widest text-neutral-400 dept-hover-translate" style="display:block;margin-top:0.5rem;transition:transform 0.5s;transition-delay:75ms;">${team.role}</span>
          
          <!-- Mobile Collapsible Grid -->
          <div class="mobile-inline-grid" style="height:${hoveredIndex === idx ? '16rem' : '0'};opacity:${hoveredIndex === idx ? '1' : '0'};overflow:hidden;border-radius:0.75rem;margin-top:${hoveredIndex === idx ? '1.5rem' : '0'};transition:all 0.5s;">
            ${mobileImagesHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Update desktop grid on right
  const currentDept = teamDepartments[hoveredIndex];
  if (currentDept) {
    renderMemberGrid(currentDept.members, desktopGrid);
    if (deptTitle) deptTitle.textContent = currentDept.name;
    if (deptCount) {
      deptCount.textContent = `${currentDept.count} ${currentDept.count === 1 ? 'Member' : 'Members'}`;
    }
  }

  // Setup Event Listeners
  document.querySelectorAll('.team-dept-row').forEach(row => {
    row.addEventListener('mouseenter', () => {
      const idx = parseInt(row.dataset.idx);
      if (idx === hoveredIndex) return;
      hoveredIndex = idx;
      renderTeamUI();
    });

    row.addEventListener('click', () => {
      const idx = parseInt(row.dataset.idx);
      if (idx === hoveredIndex) return;
      hoveredIndex = idx;
      renderTeamUI();
    });
  });
}

// ── Load Data from Firebase ────────────────────────────────────────

async function loadTeamData() {
  try {
    const res = await getAll('team_members');
    const activeMembers = res.filter(m => m.active !== false);

    const deptMap = {};
    activeMembers.forEach(m => {
      const dept = m.department || 'Core';
      if (!deptMap[dept]) deptMap[dept] = [];
      deptMap[dept].push({
        name: m.name,
        role: m.position || 'Member',
        img: m.photoUrl || 'images/team/member-1.jpg',
      });
    });

    teamDepartments = Object.keys(deptMap).map(dept => ({
      name: dept,
      role: dept,
      count: deptMap[dept].length,
      members: deptMap[dept],
    }));

    if (teamDepartments.length > 0) {
      renderTeamUI();
    } else {
      // Fallback message
      const listContainer = document.getElementById('departmentsList');
      if (listContainer) listContainer.innerHTML = `<p style="color:#737373;padding:4rem 0;">No team members registered yet.</p>`;
    }
  } catch (err) {
    console.error('Failed to load team data:', err);
  }
}

// ── Initialize ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadTeamData();
});
