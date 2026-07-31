'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { DataTable, Column } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Search,
  Filter,
  UserCheck,
  Ticket,
  Mail,
  Phone,
  GraduationCap,
  Calendar,
  CheckCircle,
  Clock,
  X,
  Trash2,
} from 'lucide-react';
import { Registration, RegistrationStatus } from '@/types/registration.types';
import { EventItem } from '@/types/event.types';

export default function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchEventsList = async () => {
    try {
      const res = await fetch('/api/events?limit=50').then((r) => r.json());
      if (res.success) {
        setEvents(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch events list', err);
    }
  };

  const fetchRegistrations = async () => {
    setIsLoading(true);
    try {
      let url = `/api/registrations?page=${page}&limit=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (selectedEventId) url += `&eventId=${encodeURIComponent(selectedEventId)}`;

      const res = await fetch(url).then((r) => r.json());
      if (res.success) {
        setRegistrations(res.data);
        if (res.meta) setTotalPages(res.meta.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch registrations', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEventsList();
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [page, search, selectedEventId]);

  // Export to CSV function
  const exportToCSV = () => {
    if (registrations.length === 0) return;

    const headers = [
      'Confirmation Code',
      'Student Name',
      'Email',
      'Student ID',
      'Phone',
      'Department',
      'Year',
      'Event Title',
      'Status',
      'Registered Timestamp',
    ];

    const rows = registrations.map((r) => [
      `"${r.confirmationCode}"`,
      `"${r.name}"`,
      `"${r.email}"`,
      `"${r.studentId}"`,
      `"${r.phone}"`,
      `"${r.department}"`,
      `"${r.year}"`,
      `"${r.eventTitle}"`,
      `"${r.status}"`,
      `"${new Date(r.timestamp).toLocaleString()}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `registrations_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to Excel function (Tab-separated values / .xls compatible format)
  const exportToExcel = () => {
    if (registrations.length === 0) return;

    const headers = [
      'Confirmation Code',
      'Student Name',
      'Email',
      'Student ID',
      'Phone',
      'Department',
      'Year',
      'Event Title',
      'Status',
      'Registered Timestamp',
    ];

    const rows = registrations.map((r) => [
      r.confirmationCode,
      r.name,
      r.email,
      r.studentId,
      r.phone,
      r.department,
      r.year,
      r.eventTitle,
      r.status,
      new Date(r.timestamp).toLocaleString(),
    ]);

    const tsvContent =
      'data:application/vnd.ms-excel;charset=utf-8,' +
      [headers.join('\t'), ...rows.map((e) => e.join('\t'))].join('\n');

    const encodedUri = encodeURI(tsvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `registrations_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleStatusChange = async (id: string, newStatus: RegistrationStatus) => {
    try {
      await fetch(`/api/registrations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchRegistrations();
    } catch (err) {
      console.error('Failed to update registration status', err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await fetch(`/api/registrations/${deletingId}`, { method: 'DELETE' });
      fetchRegistrations();
    } catch (err) {
      console.error('Delete registration error', err);
    } finally {
      setDeletingId(null);
    }
  };

  const columns: Column<Registration>[] = [
    {
      header: 'Student Info',
      accessorKey: 'name',
      cell: (row) => (
        <div>
          <span className="font-bold text-slate-100">{row.name}</span>
          <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
            <span className="font-mono text-amber-400 font-semibold">{row.studentId}</span>
            <span>&bull;</span>
            <span>{row.department} ({row.year})</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Confirmation Code',
      accessorKey: 'confirmationCode',
      cell: (row) => (
        <div className="flex items-center space-x-1.5 font-mono text-xs font-semibold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
          <Ticket className="w-3.5 h-3.5" />
          <span>{row.confirmationCode}</span>
        </div>
      ),
    },
    {
      header: 'Event',
      accessorKey: 'eventTitle',
      cell: (row) => (
        <span className="text-xs font-medium text-slate-300 line-clamp-1">{row.eventTitle}</span>
      ),
    },
    {
      header: 'Contact',
      accessorKey: 'email',
      cell: (row) => (
        <div className="text-xs text-slate-400 space-y-0.5">
          <div className="flex items-center space-x-1">
            <Mail className="w-3 h-3 text-slate-500" />
            <span>{row.email}</span>
          </div>
          <div className="flex items-center space-x-1 text-[11px] text-slate-500">
            <Phone className="w-3 h-3 text-slate-600" />
            <span>{row.phone}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => (
        <select
          value={row.status}
          onChange={(e) => handleStatusChange(row.id, e.target.value as RegistrationStatus)}
          className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1 text-xs font-semibold text-slate-200 focus:border-amber-500 focus:outline-none"
        >
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="PENDING">PENDING</option>
          <option value="ATTENDED">ATTENDED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => setDeletingId(row.id)}
          className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          title="Delete Registration"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Registration Management"
        description="Filter registrations by event, search records, and export to CSV or Excel"
      >
        <button
          onClick={exportToCSV}
          disabled={registrations.length === 0}
          className="flex items-center space-x-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-slate-100 hover:bg-slate-800 disabled:opacity-50 transition-all"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Export CSV</span>
        </button>
        <button
          onClick={exportToExcel}
          disabled={registrations.length === 0}
          className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 hover:brightness-110 disabled:opacity-50 transition-all"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Excel</span>
        </button>
      </PageHeader>

      {/* Event Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl">
        <div className="flex items-center space-x-2 flex-1">
          <Filter className="w-4 h-4 text-amber-400 shrink-0" />
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full sm:w-72 rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
          >
            <option value="">All Events</option>
            {events.map((evt) => (
              <option key={evt.id} value={evt.id}>
                {evt.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Registrations Data Table */}
      <DataTable
        columns={columns}
        data={registrations}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search by student name, email, ID, confirmation code..."
        searchValue={search}
        onSearchChange={setSearch}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No student registrations found."
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingId}
        title="Delete Registration"
        message="Are you sure you want to delete this student registration record?"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
