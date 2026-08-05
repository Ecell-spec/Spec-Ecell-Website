'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import {
  Save,
  Sparkles,
  UserCheck,
  Users,
  HelpCircle,
  Mail,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Image as ImageIcon,
  Link as LinkIcon,
} from 'lucide-react';
import { HomepageData, FacultyMember, LeaderMember, FaqItem } from '@/types/homepage.types';

export default function AdminHomepageCMSPage() {
  const [activeTab, setActiveTab] = useState<'hero' | 'faculty' | 'leadership' | 'faq' | 'contact'>('hero');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [homepage, setHomepage] = useState<HomepageData>({
    hero: {
      title: '',
      subtitle: '',
      backgroundImageUrl: '',
      ctaText: '',
      ctaLink: '',
    },
    faculty: [],
    leadership: [],
    faq: [],
    contact: {
      email: '',
      phone: '',
      address: '',
      officeHours: '',
      twitterUrl: '',
      linkedinUrl: '',
      instagramUrl: '',
      githubUrl: '',
    },
    updatedAt: '',
  });

  const fetchHomepageData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/homepage.json');
      const json = await res.json();
      if (json.success && json.data) {
        setHomepage(json.data);
      }
    } catch (err) {
      console.error('Failed to load homepage content', err);
      setErrorMessage('Failed to load homepage content');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHomepageData();
  }, []);

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const res = await fetch('/api/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(homepage),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMessage(json.error?.message || 'Failed to update homepage content');
        return;
      }

      setHomepage(json.data);
      setSuccessMessage('Homepage content updated successfully!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage('Network error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper functions for dynamic array management
  const addFaculty = () => {
    setHomepage({
      ...homepage,
      faculty: [
        ...homepage.faculty,
        {
          id: `fac_new_${Date.now()}`,
          name: 'New Faculty Mentor',
          title: 'Department Head',
          bio: 'Mentor bio...',
          photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
        },
      ],
    });
  };

  const removeFaculty = (index: number) => {
    const updated = [...homepage.faculty];
    updated.splice(index, 1);
    setHomepage({ ...homepage, faculty: updated });
  };

  const addLeader = () => {
    setHomepage({
      ...homepage,
      leadership: [
        ...homepage.leadership,
        {
          id: `ldr_new_${Date.now()}`,
          name: 'New Team Leader',
          role: 'Team Lead',
          bio: 'Leader summary...',
          photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
        },
      ],
    });
  };

  const removeLeader = (index: number) => {
    const updated = [...homepage.leadership];
    updated.splice(index, 1);
    setHomepage({ ...homepage, leadership: updated });
  };

  const addFaq = () => {
    setHomepage({
      ...homepage,
      faq: [
        ...homepage.faq,
        {
          id: `faq_new_${Date.now()}`,
          question: 'New Question?',
          answer: 'Detailed answer response...',
          category: 'General',
        },
      ],
    });
  };

  const removeFaq = (index: number) => {
    const updated = [...homepage.faq];
    updated.splice(index, 1);
    setHomepage({ ...homepage, faq: updated });
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <RefreshCw className="w-8 h-8 mx-auto animate-spin text-amber-500 mb-3" />
        <p className="text-sm font-semibold">Loading Homepage CMS Content...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Homepage CMS Editor"
        description="Manage all homepage content sections: Hero, Faculty, Leadership, FAQ, and Contact Information"
      >
        <button
          onClick={() => handleSaveAll()}
          disabled={isSaving}
          className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-50 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving Changes...' : 'Save All Changes'}</span>
        </button>
      </PageHeader>

      {/* Success / Error Banners */}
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

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto">
        {[
          { id: 'hero', label: 'Hero & CTA', icon: Sparkles },
          { id: 'faculty', label: `Faculty (${homepage.faculty.length})`, icon: UserCheck },
          { id: 'leadership', label: `Leadership (${homepage.leadership.length})`, icon: Users },
          { id: 'faq', label: `FAQ (${homepage.faq.length})`, icon: HelpCircle },
          { id: 'contact', label: 'Contact Info', icon: Mail },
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

      {/* TAB 1: HERO & CTA */}
      {activeTab === 'hero' && (
        <form onSubmit={handleSaveAll} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-5 text-xs">
          <h2 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Hero & Call To Action Header</span>
          </h2>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Hero Title</label>
            <input
              type="text"
              required
              value={homepage.hero.title}
              onChange={(e) =>
                setHomepage({ ...homepage, hero: { ...homepage.hero, title: e.target.value } })
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Hero Subtitle</label>
            <textarea
              required
              rows={3}
              value={homepage.hero.subtitle}
              onChange={(e) =>
                setHomepage({ ...homepage, hero: { ...homepage.hero, subtitle: e.target.value } })
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1 flex items-center space-x-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
              <span>Hero Background Image URL</span>
            </label>
            <input
              type="text"
              required
              value={homepage.hero.backgroundImageUrl}
              onChange={(e) =>
                setHomepage({
                  ...homepage,
                  hero: { ...homepage.hero, backgroundImageUrl: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">CTA Button Text</label>
              <input
                type="text"
                required
                value={homepage.hero.ctaText}
                onChange={(e) =>
                  setHomepage({ ...homepage, hero: { ...homepage.hero, ctaText: e.target.value } })
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1 flex items-center space-x-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-slate-500" />
                <span>CTA Link Destination</span>
              </label>
              <input
                type="text"
                required
                value={homepage.hero.ctaLink}
                onChange={(e) =>
                  setHomepage({ ...homepage, hero: { ...homepage.hero, ctaLink: e.target.value } })
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 focus:border-amber-500 focus:outline-none font-mono"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: FACULTY SECTION */}
      {activeTab === 'faculty' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Faculty Mentors & Advisors</h2>
            <button
              onClick={addFaculty}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Faculty Member</span>
            </button>
          </div>

          {homepage.faculty.map((member, idx) => (
            <div key={member.id || idx} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-3 relative group">
              <button
                onClick={() => removeFaculty(idx)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Remove Faculty"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Name</label>
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => {
                      const updated = [...homepage.faculty];
                      updated[idx].name = e.target.value;
                      setHomepage({ ...homepage, faculty: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Title & Role</label>
                  <input
                    type="text"
                    value={member.title}
                    onChange={(e) => {
                      const updated = [...homepage.faculty];
                      updated[idx].title = e.target.value;
                      setHomepage({ ...homepage, faculty: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Biography</label>
                <textarea
                  rows={2}
                  value={member.bio || ''}
                  onChange={(e) => {
                    const updated = [...homepage.faculty];
                    updated[idx].bio = e.target.value;
                    setHomepage({ ...homepage, faculty: updated });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Photo URL</label>
                <input
                  type="text"
                  value={member.photoUrl || ''}
                  onChange={(e) => {
                    const updated = [...homepage.faculty];
                    updated[idx].photoUrl = e.target.value;
                    setHomepage({ ...homepage, faculty: updated });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: LEADERSHIP SECTION */}
      {activeTab === 'leadership' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Student Leadership Team</h2>
            <button
              onClick={addLeader}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Leader</span>
            </button>
          </div>

          {homepage.leadership.map((member, idx) => (
            <div key={member.id || idx} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-3 relative group">
              <button
                onClick={() => removeLeader(idx)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Remove Leader"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Name</label>
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => {
                      const updated = [...homepage.leadership];
                      updated[idx].name = e.target.value;
                      setHomepage({ ...homepage, leadership: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Role Title</label>
                  <input
                    type="text"
                    value={member.role}
                    onChange={(e) => {
                      const updated = [...homepage.leadership];
                      updated[idx].role = e.target.value;
                      setHomepage({ ...homepage, leadership: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Photo URL</label>
                  <input
                    type="text"
                    value={member.photoUrl || ''}
                    onChange={(e) => {
                      const updated = [...homepage.leadership];
                      updated[idx].photoUrl = e.target.value;
                      setHomepage({ ...homepage, leadership: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">LinkedIn Profile URL</label>
                  <input
                    type="text"
                    value={member.linkedinUrl || ''}
                    onChange={(e) => {
                      const updated = [...homepage.leadership];
                      updated[idx].linkedinUrl = e.target.value;
                      setHomepage({ ...homepage, leadership: updated });
                    }}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: FAQ SECTION */}
      {activeTab === 'faq' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100">Frequently Asked Questions</h2>
            <button
              onClick={addFaq}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-amber-400 hover:bg-slate-800 font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ</span>
            </button>
          </div>

          {homepage.faq.map((item, idx) => (
            <div key={item.id || idx} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 space-y-3 relative">
              <button
                onClick={() => removeFaq(idx)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Remove FAQ"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Question</label>
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) => {
                    const updated = [...homepage.faq];
                    updated[idx].question = e.target.value;
                    setHomepage({ ...homepage, faq: updated });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Answer</label>
                <textarea
                  rows={3}
                  value={item.answer}
                  onChange={(e) => {
                    const updated = [...homepage.faq];
                    updated[idx].answer = e.target.value;
                    setHomepage({ ...homepage, faq: updated });
                  }}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: CONTACT INFO */}
      {activeTab === 'contact' && (
        <form onSubmit={handleSaveAll} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4 text-xs">
          <h2 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
            <Mail className="w-4 h-4 text-amber-400" />
            <span>Contact Information & Social Links</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Official Email</label>
              <input
                type="email"
                required
                value={homepage.contact.email}
                onChange={(e) =>
                  setHomepage({
                    ...homepage,
                    contact: { ...homepage.contact, email: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={homepage.contact.phone}
                onChange={(e) =>
                  setHomepage({
                    ...homepage,
                    contact: { ...homepage.contact, phone: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1">Physical Address</label>
            <input
              type="text"
              required
              value={homepage.contact.address}
              onChange={(e) =>
                setHomepage({
                  ...homepage,
                  contact: { ...homepage.contact, address: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Twitter / X URL</label>
              <input
                type="text"
                value={homepage.contact.twitterUrl || ''}
                onChange={(e) =>
                  setHomepage({
                    ...homepage,
                    contact: { ...homepage.contact, twitterUrl: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-semibold mb-1">LinkedIn URL</label>
              <input
                type="text"
                value={homepage.contact.linkedinUrl || ''}
                onChange={(e) =>
                  setHomepage({
                    ...homepage,
                    contact: { ...homepage.contact, linkedinUrl: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono"
              />
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
