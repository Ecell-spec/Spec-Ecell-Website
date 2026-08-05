/* ======================================================================
   About Page Logic — Core Pillars, Stats, Milestones Data Loading
   ====================================================================== */

import { Icons, initScrollReveal } from './app.js';
import { getSiteContent } from './firebase-config.js';

// ── Default Fallback Data ──────────────────────────────────────────

const defaultPillars = [
  {
    title: "Vision & Mission",
    desc: "To establish a self-sustaining ecosystem that transforms students into job creators, fostering leadership and commercializing ideas.",
  },
  {
    title: "Mentorship & Guidance",
    desc: "Connecting aspiring student founders with seasoned entrepreneurs, legal consultants, and VC partners for real-world insights.",
  },
  {
    title: "Incubation Support",
    desc: "Providing infrastructure, resources, legal incorporation aid, and prototype development grants to promising college ventures.",
  },
];

const defaultStats = [
  { value: "15+", label: "Incubated Startups" },
  { value: "50+", label: "Investors & Mentors" },
  { value: "₹50L+", label: "Funding Disbursed" },
  { value: "5,000+", label: "Students Reached" },
];

const defaultMilestones = [
  {
    year: "2022",
    title: "The Genesis",
    desc: "SPEC E-Cell was established with the goal of nurturing raw business concepts and fostering entrepreneurship on campus.",
  },
  {
    year: "2023",
    title: "Cohort 1.0 & Seed Fund",
    desc: "Launched our first startup cohort and distributed initial prototype grants. Two student ventures achieved commercial sales.",
  },
  {
    year: "2024",
    title: "National Recognition",
    desc: "Recognized as one of the fastest-growing college entrepreneurship cells, partnering with top angel network syndicates.",
  },
  {
    year: "2025",
    title: "Accelerator Partnerships",
    desc: "Created partnerships with global incubators and expanded physical co-working hubs for student teams.",
  },
];

// ── Render Functions ───────────────────────────────────────────────

function renderPillars(pillars) {
  const container = document.getElementById('pillarsGrid');
  if (!container) return;

  const icons = [
    `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`, // Target
    `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`, // Compass
    `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-white"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`, // Zap
  ];

  container.innerHTML = pillars.map((p, idx) => `
    <div class="group relative bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 rounded-3xl p-8 h-80 flex flex-col justify-between overflow-hidden cursor-pointer shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.4),0_15px_35px_rgba(0,0,0,0.6)] hover:border-white/40 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] reveal">
      <div class="absolute inset-0 bg-gradient-to-br from-white/[0.1] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
      <div class="glass-corner">${Icons.arrowUpRight}</div>
      <div style="position:relative;z-index:10;">
        <div style="width:3rem;height:3rem;border-radius:0.75rem;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;margin-bottom:1.5rem;box-shadow:inset 0 1px 1px rgba(255,255,255,0.3);">
          ${icons[idx % 3]}
        </div>
        <h3 class="font-display font-bold mb-3 text-white" style="font-size:1.5rem;">${p.title}</h3>
        <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;">${p.description || p.desc}</p>
      </div>
    </div>
  `).join('');
}

function renderStats(stats) {
  const container = document.getElementById('statsGrid');
  if (!container) return;

  container.innerHTML = stats.map(s => `
    <div class="group relative bg-gradient-to-br from-white/[0.09] via-white/[0.02] to-transparent backdrop-blur-2xl border border-white/20 rounded-2xl p-6 text-center overflow-hidden cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_24px_rgba(0,0,0,0.4)] hover:border-white/40 hover:shadow-[0_0_25px_rgba(255,255,255,0.12)] reveal">
      <div class="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      <div class="glass-corner">${Icons.arrowUpRight}</div>
      <div style="position:relative;z-index:10;padding:1rem 0;">
        <span class="block text-4xl sm:text-5xl font-display font-black tracking-tight mb-2 text-transparent" style="background:linear-gradient(to bottom, #fff, #d4d4d4);-webkit-background-clip:text;background-clip:text;">
          ${s.value}
        </span>
        <span class="text-xs uppercase tracking-widest text-neutral-400 group-hover:text-neutral-200 transition-colors">
          ${s.label}
        </span>
      </div>
    </div>
  `).join('');
}

function renderTimeline(milestones) {
  const container = document.getElementById('milestoneTimeline');
  if (!container) return;

  container.innerHTML = milestones.map((m, idx) => `
    <div class="relative group cursor-pointer reveal" style="transition-delay:${idx * 0.1}s;">
      <div class="absolute w-4 h-4 rounded-full bg-black border-2 border-white/40 group-hover:border-white group-hover:bg-white group-hover:scale-125 transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.4)]" style="left:-39px;top:0.375rem;"></div>
      <span class="inline-block text-sm font-mono text-neutral-400 mb-1 group-hover:text-white transition-colors">
        ${m.year}
      </span>
      <h3 class="text-xl font-display font-bold mb-2 group-hover:translate-x-1 transition-transform duration-300 text-white">
        ${m.title}
      </h3>
      <p style="color:#a3a3a3;font-size:0.875rem;line-height:1.625;max-width:40rem;">
        ${m.description || m.desc}
      </p>
    </div>
  `).join('');
}

// ── Load Data from Firebase ────────────────────────────────────────

async function loadAboutPageData() {
  try {
    const data = await getSiteContent('about');

    if (data) {
      // Pillars
      if (data.corePillars && data.corePillars.length > 0) {
        renderPillars(data.corePillars);
      } else {
        renderPillars(defaultPillars);
      }

      // Stats
      if (data.statistics && data.statistics.length > 0) {
        renderStats(data.statistics);
      } else {
        renderStats(defaultStats);
      }

      // Milestones
      if (data.milestones && data.milestones.length > 0) {
        renderTimeline(data.milestones);
      } else {
        renderTimeline(defaultMilestones);
      }
    } else {
      // Use defaults
      renderPillars(defaultPillars);
      renderStats(defaultStats);
      renderTimeline(defaultMilestones);
    }
  } catch (err) {
    console.error('Failed to load about page content:', err);
    // Use defaults on failure
    renderPillars(defaultPillars);
    renderStats(defaultStats);
    renderTimeline(defaultMilestones);
  } finally {
    // Re-init reveal animations
    initScrollReveal();
  }
}

// ── Initialize ─────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  loadAboutPageData();
});
