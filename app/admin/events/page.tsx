'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { DataTable, Column } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import {
  Plus,
  Edit2,
  Trash2,
  Calendar,
  MapPin,
  X,
  Search,
  Globe,
  Clock,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { EventItem, EventStatus } from '@/types/event.types';

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    venue: '',
    date: '',
    time: '',
    registrationDeadline: '',
    status: 'UPCOMING' as EventStatus,
    capacity: 100,
    bannerImage: '',
    isFeatured: false,
    seoTitle: '',
    metaDescription: '',
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      let url = `/api/events?page=${page}&limit=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statusFilter) url += `&status=${encodeURIComponent(statusFilter)}`;

      const res = await fetch(url).then((r) => r.json());
      if (res.success) {
        setEvents(res.data);
        if (res.meta) setTotalPages(res.meta.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch events', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [page, search, statusFilter]);

  const handleOpenCreateModal = () => {
    const today = new Date().toISOString().split('T')[0];
    setEditingEvent(null);
    setFormData({
      title: '',
      slug: '',
      description: '',
      venue: '',
      date: today,
      time: '10:00 AM',
      registrationDeadline: today,
      status: 'UPCOMING',
      capacity: 100,
      bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800',
      isFeatured: false,
      seoTitle: '',
      metaDescription: '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (event: EventItem) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      slug: event.slug,
      description: event.description,
      venue: event.venue,
      date: event.date,
      time: event.time,
      registrationDeadline: event.registrationDeadline || event.date,
      status: event.status,
      capacity: event.capacity || 100,
      bannerImage: event.bannerImage || '',
      isFeatured: event.isFeatured,
      seoTitle: event.seoTitle || '',
      metaDescription: event.metaDescription || '',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const isEdit = !!editingEvent;
      const endpoint = isEdit ? `/api/events/${editingEvent.id}` : '/api/events';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error?.message || 'Failed to save event');
        setIsSubmitting(false);
        return;
      }

      setIsModalOpen(false);
      fetchEvents();
    } catch (err: any) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await fetch(`/api/events/${deletingId}`, { method: 'DELETE' });
      fetchEvents();
    } catch (err) {
      console.error('Delete event error', err);
    } finally {
      setDeletingId(null);
    }
  };

  const columns: Column<EventItem>[] = [
    {
      header: 'Event Name & SEO',
      accessorKey: 'title',
      cell: (row) => (
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-100">{row.title}</span>
            {row.isFeatured && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Featured
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{row.description}</p>
        </div>
      ),
    },
    {
      header: 'Auto Status',
      accessorKey: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Venue',
      accessorKey: 'venue',
      cell: (row) => (
        <div className="flex items-center space-x-1.5 text-xs text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{row.venue}</span>
        </div>
      ),
    },
    {
      header: 'Date & Deadline',
      accessorKey: 'date',
      cell: (row) => (
        <div className="text-xs text-slate-300 space-y-0.5">
          <div className="flex items-center space-x-1">
            <Calendar className="w-3 h-3 text-slate-500" />
            <span>{row.date} ({row.time})</span>
          </div>
          {row.registrationDeadline && (
            <div className="flex items-center space-x-1 text-[10px] text-slate-500">
              <Clock className="w-3 h-3 text-amber-500/70" />
              <span>Deadline: {row.registrationDeadline}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenEditModal(row)}
            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors"
            title="Edit Event"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeletingId(row.id)}
            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete Event"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Complete Events CMS"
        description="Full CRUD management with automatic Upcoming, Live, and Completed status calculation"
      >
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Event</span>
        </button>
      </PageHeader>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl">
        <div className="flex items-center space-x-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Filter Status:</span>
          {['', 'UPCOMING', 'LIVE', 'COMPLETED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                statusFilter === st
                  ? 'border-amber-500 bg-amber-500/10 text-amber-300 font-bold'
                  : 'border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {st || 'All Statuses'}
            </button>
          ))}
        </div>
      </div>

      {/* Events Data Table */}
      <DataTable
        columns={columns}
        data={events}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search events by title, description or venue..."
        searchValue={search}
        onSearchChange={setSearch}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No events found."
      />

      {/* Modal Drawer: Create / Edit Event */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-slate-100">
                  {editingEvent ? 'Edit Event (CRUD)' : 'Add New Event (CRUD)'}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Event Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. E-Summit 2026"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Custom Slug (Optional)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. e-summit-2026"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Banner Image URL</label>
                <input
                  type="text"
                  value={formData.bannerImage}
                  onChange={(e) => setFormData({ ...formData, bannerImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short description..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Venue / Location</label>
                  <input
                    type="text"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="Main Auditorium, Block A"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Capacity</label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Event Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Event Time</label>
                  <input
                    type="text"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    placeholder="10:00 AM"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Registration Deadline</label>
                  <input
                    type="date"
                    value={formData.registrationDeadline}
                    onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Manual Status Override</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as EventStatus })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="UPCOMING">UPCOMING (Auto Computed)</option>
                    <option value="LIVE">LIVE (Auto Computed)</option>
                    <option value="COMPLETED">COMPLETED (Auto Computed)</option>
                    <option value="CANCELLED">CANCELLED (Manual Override)</option>
                  </select>
                </div>
                <div className="pt-4 flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isFeatured"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="rounded border-slate-800 bg-slate-950 text-amber-500 focus:ring-amber-500"
                  />
                  <label htmlFor="isFeatured" className="text-slate-300 font-semibold">
                    Feature on Homepage Carousel
                  </label>
                </div>
              </div>

              {/* SEO Fields Accordion Section */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <p className="font-bold text-amber-400 flex items-center space-x-1">
                  <Globe className="w-3.5 h-3.5" />
                  <span>SEO & Metadata Options</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">SEO Meta Title</label>
                    <input
                      type="text"
                      value={formData.seoTitle}
                      onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                      placeholder="Title tag for search engine indexing"
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Meta Description</label>
                    <input
                      type="text"
                      value={formData.metaDescription}
                      onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                      placeholder="Snippet description for SEO preview"
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving Event...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deletingId}
        title="Delete Event"
        message="Are you sure you want to delete this event record from the CMS repository?"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
