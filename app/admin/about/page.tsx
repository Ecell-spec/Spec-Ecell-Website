'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import {
  Save,
  Info,
  Target,
  Compass,
  Layers,
  BarChart3,
  Flag,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { AboutPageData } from '@/types/about.types';

export default function AdminAboutCMSPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'pillars' | 'stats' | 'milestones' | 'timetable'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [aboutData, setAboutData] = useState<AboutPageData>({
    aboutDescription: '',
    vision: '',
    mission: '',
    corePillars: [],
    statistics: [],
    milestones: [],
    timetable: [],
    updatedAt: '',
  });

  const fetchAboutData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/about.json');
      const json = await res.json();
      if (json.success && json.data) {
        setAboutData(json.data);
      }
    } catch (err) {
      console.error('Failed to load about page content', err);
      setErrorMessage('Failed to load about page content');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAboutData();
  }, []);

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const res = await fetch('/api/about', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aboutData),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMessage(json.error?.message || 'Failed to update about page content');
        return;
      }

      setAboutData(json.data);
      setSuccessMessage('About page content updated successfully!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage('Network error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper functions for dynamic array management
  const addPillar = () => {
    setAboutData({
      ...aboutData,
      corePillars: [
        ...aboutData.corePillars,
        {
          id: `plr_new_${Date.now()}`,
          title: 'New Pillar',
          description: 'Pillar description...',
          icon: 'Sparkles',
        },
      ],
    });
  };

  const removePillar = (index: number) => {
    const updated = [...aboutData.corePillars];
    updated.splice(index, 1);
    setAboutData({ ...aboutData, corePillars: updated });
  };

  const addStat = () => {
    setAboutData({
      ...aboutData,
      statistics: [
        ...aboutData.statistics,
        {
          id: `stat_new_${Date.now()}`,
          label: 'New Metric',
          value: '100',
          suffix: '+',
        },
      ],
    });
  };

  const removeStat = (index: number) => {
    const updated = [...aboutData.statistics];
    updated.splice(index, 1);
    setAboutData({ ...aboutData, statistics: updated });
  };

  const addMilestone = () => {
    setAboutData({
      ...aboutData,
      milestones: [
        ...aboutData.milestones,
        {
          id: `mls_new_${Date.now()}`,
          year: new Date().getFullYear().toString(),
          title: 'New Milestone Title',
          description: 'Milestone description...',
        },
      ],
    });
  };

  const removeMilestone = (index: number) => {
    const updated = [...aboutData.milestones];
    updated.splice(index, 1);
    setAboutData({ ...aboutData, milestones: updated });
  };

  const addTimetableItem = () => {
    setAboutData({
      ...aboutData,
      timetable: [
        ...aboutData.timetable,
        {
          id: `tbl_new_${Date.now()}`,
          time: '10:00 AM - 11:00 AM',
          title: 'New Session Title',
          description: 'Session overview...',
          speaker: 'Guest Speaker',
        },
      ],
    });
  };

  const removeTimetableItem = (index: number) => {
    const updated = [...aboutData.timetable];
    updated.splice(index, 1);
    setAboutData({ ...aboutData, timetable: updated });
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <RefreshCw className="w-8 h-8 mx-auto animate-spin text-amber-500 mb-3" />
        <p className="text-sm font-semibold">Loading About Page Content...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="About Page CMS Editor"
        description="Manage About Description, Vision, Mission, Core Pillars, Statistics, Milestones, and Timetable"
      >
        <button
          onClick={() => handleSaveAll()}
          disabled={isSaving}
          className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-50 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save All Changes'}</span>
        </button>
      </PageHeader>

      {/* Banners */}
      {successMessage && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300 flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300 flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview & Mission', icon: Info },
          { id: 'pillars', label: `Pillars (${aboutData.corePillars.length})`, icon: Layers },
          { id: 'stats', label: `Stats (${aboutData.statistics.length})`, icon: BarChart3 },
          { id: 'milestones', label: `Milestones (${aboutData.milestones.length})`, icon: Flag },
          { id: 'timetable', label: `Timetable (${aboutData.timetable.length})`, icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-3 text-xs font-bold border-b-2 transition-all shrink-0 ${
                isActive
                  ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW, VISION & MISSION */}
      {activeTab === 'overview' && (
        <form onSubmit={handleSaveAll} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-5 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold mb-1 flex items-center space-x-1.5">
              <Info className="w-4 h-4 text-amber-400" />
              <span>About Description</span>
            </label>
            <textarea
              required
              rows={4}
              value={aboutData.aboutDescription}
              onChange={(e) => setAboutData({ ...aboutData, aboutDescription: e.target.value })}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1 flex items-center space-x-1.5">
              <Compass className="w-4 h-4 text-blue-400" />
              <span>Vision Statement</span>
            </label>
            <textarea
              required
              rows={3}
              value={aboutData.vision}
              onChange={(e) => setAboutData({ ...aboutData, vision: e.target.value })}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1 flex items-center space-x-1.5">
              <Target className="w-4 h-4 text-purple-400" />
              <span>Mission Statement</span>
            </label>
            <textarea
              required
              rows={3}
              value={aboutData.mission}
              onChange={(e) => setAboutData({ ...aboutData, mission: e.target.value })}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </form>
      )}

      {/* TAB 2: CORE PILLARS */}
      {activeTab === 'pillars' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Core Pillars</h2>
            <button
              onClick={addPillar}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Core Pillar</span>
            </button>
          </div>

          {aboutData.corePillars.map((pillar, idx) => (
            <div key={pillar.id || idx} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-3 relative">
              <button
                onClick={() => removePillar(idx)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Title</label>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(e) => {
                      const updated = [...aboutData.corePillars];
                      updated[idx].title = e.target.value;
                      setAboutData({ ...aboutData, corePillars: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Icon Identifier</label>
                  <input
                    type="text"
                    value={pillar.icon || ''}
                    onChange={(e) => {
                      const updated = [...aboutData.corePillars];
                      updated[idx].icon = e.target.value;
                      setAboutData({ ...aboutData, corePillars: updated });
                    }}
                    placeholder="Rocket, Coins, Sparkles..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={pillar.description}
                  onChange={(e) => {
                    const updated = [...aboutData.corePillars];
                    updated[idx].description = e.target.value;
                    setAboutData({ ...aboutData, corePillars: updated });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: STATISTICS */}
      {activeTab === 'stats' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Key Statistics</h2>
            <button
              onClick={addStat}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Metric</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {aboutData.statistics.map((stat, idx) => (
              <div key={stat.id || idx} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 space-y-2 relative">
                <button
                  onClick={() => removeStat(idx)}
                  className="absolute top-3 right-3 p-1 text-slate-500 hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Label</label>
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => {
                      const updated = [...aboutData.statistics];
                      updated[idx].label = e.target.value;
                      setAboutData({ ...aboutData, statistics: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Value</label>
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => {
                        const updated = [...aboutData.statistics];
                        updated[idx].value = e.target.value;
                        setAboutData({ ...aboutData, statistics: updated });
                      }}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-100 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Suffix</label>
                    <input
                      type="text"
                      value={stat.suffix || ''}
                      onChange={(e) => {
                        const updated = [...aboutData.statistics];
                        updated[idx].suffix = e.target.value;
                        setAboutData({ ...aboutData, statistics: updated });
                      }}
                      placeholder="+, %, k"
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-100 font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MILESTONES */}
      {activeTab === 'milestones' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Historical Milestones</h2>
            <button
              onClick={addMilestone}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Milestone</span>
            </button>
          </div>

          {aboutData.milestones.map((item, idx) => (
            <div key={item.id || idx} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-3 relative">
              <button
                onClick={() => removeMilestone(idx)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Year / Date</label>
                  <input
                    type="text"
                    value={item.year}
                    onChange={(e) => {
                      const updated = [...aboutData.milestones];
                      updated[idx].year = e.target.value;
                      setAboutData({ ...aboutData, milestones: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-400 font-semibold mb-1">Milestone Title</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const updated = [...aboutData.milestones];
                      updated[idx].title = e.target.value;
                      setAboutData({ ...aboutData, milestones: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const updated = [...aboutData.milestones];
                    updated[idx].description = e.target.value;
                    setAboutData({ ...aboutData, milestones: updated });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: TIMETABLE */}
      {activeTab === 'timetable' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Timetable & Schedule</h2>
            <button
              onClick={addTimetableItem}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Timetable Item</span>
            </button>
          </div>

          {aboutData.timetable.map((item, idx) => (
            <div key={item.id || idx} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-3 relative">
              <button
                onClick={() => removeTimetableItem(idx)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={item.time}
                    onChange={(e) => {
                      const updated = [...aboutData.timetable];
                      updated[idx].time = e.target.value;
                      setAboutData({ ...aboutData, timetable: updated });
                    }}
                    placeholder="09:00 AM - 10:00 AM"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Session Title</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const updated = [...aboutData.timetable];
                      updated[idx].title = e.target.value;
                      setAboutData({ ...aboutData, timetable: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Speaker / Lead</label>
                  <input
                    type="text"
                    value={item.speaker || ''}
                    onChange={(e) => {
                      const updated = [...aboutData.timetable];
                      updated[idx].speaker = e.target.value;
                      setAboutData({ ...aboutData, timetable: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => {
                    const updated = [...aboutData.timetable];
                    updated[idx].description = e.target.value;
                    setAboutData({ ...aboutData, timetable: updated });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
