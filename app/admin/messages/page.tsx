'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { DataTable, Column } from '@/components/admin/DataTable';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import {
  Mail,
  MailOpen,
  CheckCircle,
  Clock,
  Trash2,
  Eye,
  X,
  User,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { ContactMessage, ContactStatus } from '@/types/contact.types';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [viewingMessage, setViewingMessage] = useState<ContactMessage | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMessages = async () => {
    setIsLoading(true);
    try {
      let url = `/api/contact?page=${page}&limit=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statusFilter) url += `&status=${encodeURIComponent(statusFilter)}`;

      const res = await fetch(url).then((r) => r.json());
      if (res.success) {
        setMessages(res.data);
        if (res.meta) setTotalPages(res.meta.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch contact messages', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [page, search, statusFilter]);

  const handleUpdateStatus = async (id: string, status: ContactStatus) => {
    try {
      await fetch(`/api/contact/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchMessages();
      if (viewingMessage && viewingMessage.id === id) {
        setViewingMessage({ ...viewingMessage, status });
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleOpenMessage = (msg: ContactMessage) => {
    setViewingMessage(msg);
    if (msg.status === 'UNREAD') {
      handleUpdateStatus(msg.id, 'READ');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await fetch(`/api/contact/${deletingId}`, { method: 'DELETE' });
      fetchMessages();
    } catch (err) {
      console.error('Delete message error', err);
    } finally {
      setDeletingId(null);
    }
  };

  const columns: Column<ContactMessage>[] = [
    {
      header: 'Sender Name',
      accessorKey: 'firstName',
      cell: (row) => (
        <div>
          <span className="font-bold text-slate-100">
            {row.firstName} {row.lastName}
          </span>
          <p className="text-[11px] text-slate-400 font-mono">{row.email}</p>
        </div>
      ),
    },
    {
      header: 'Message Preview',
      accessorKey: 'message',
      cell: (row) => (
        <p className="text-xs text-slate-300 line-clamp-1 max-w-xs">{row.message}</p>
      ),
    },
    {
      header: 'Received Date',
      accessorKey: 'createdAt',
      cell: (row) => (
        <span className="text-xs text-slate-400 font-mono">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => {
        const getStyle = () => {
          switch (row.status) {
            case 'UNREAD':
              return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            case 'READ':
              return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
            case 'RESOLVED':
              return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            default:
              return 'bg-slate-800 text-slate-400';
          }
        };
        return (
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStyle()}`}>
            {row.status}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenMessage(row)}
            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors"
            title="Read Message"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>

          {row.status !== 'RESOLVED' && (
            <button
              onClick={() => handleUpdateStatus(row.id, 'RESOLVED')}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
              title="Mark Resolved"
            >
              <CheckCircle className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => setDeletingId(row.id)}
            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete Message"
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
        title="Contact Messages Management"
        description="Review student and partner inquiries submitted through the contact form"
      />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status:</span>
          {['', 'UNREAD', 'READ', 'RESOLVED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                statusFilter === st
                  ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                  : 'border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st || 'All Messages'}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Data Table */}
      <DataTable
        columns={columns}
        data={messages}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search messages by sender name, email, or content..."
        searchValue={search}
        onSearchChange={setSearch}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No contact messages found."
      />

      {/* Message Viewer Drawer */}
      {viewingMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Mail className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-slate-100">Inquiry Details</h3>
              </div>
              <button onClick={() => setViewingMessage(null)} className="text-slate-500 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-start bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <p className="font-bold text-slate-100 text-sm">
                    {viewingMessage.firstName} {viewingMessage.lastName}
                  </p>
                  <p className="text-amber-400 font-mono mt-0.5">{viewingMessage.email}</p>
                </div>
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(viewingMessage.createdAt).toLocaleString()}
                </span>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Message Content</label>
                <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {viewingMessage.message}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between border-t border-slate-800">
                <span className="text-slate-400">Current Status: <strong className="text-slate-200">{viewingMessage.status}</strong></span>
                <div className="flex items-center space-x-2">
                  {viewingMessage.status !== 'RESOLVED' && (
                    <button
                      onClick={() => handleUpdateStatus(viewingMessage.id, 'RESOLVED')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400"
                    >
                      Mark as Resolved
                    </button>
                  )}
                  <button
                    onClick={() => setViewingMessage(null)}
                    className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300 hover:bg-slate-800 text-xs font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingId}
        title="Delete Message"
        message="Are you sure you want to delete this message record?"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
