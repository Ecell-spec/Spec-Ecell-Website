'use client';

import React, { useState, useEffect } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { DataTable, Column } from '@/components/admin/DataTable';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import {
  Plus,
  Edit2,
  Trash2,
  Users,
  ArrowUp,
  ArrowDown,
  Globe,
  Mail,
  UserCheck,
  UserX,
  X,
  Sparkles,
} from 'lucide-react';

import { TeamMember, TeamDepartment } from '@/types/team.types';

const DEPARTMENTS: TeamDepartment[] = ['Leadership', 'Core', 'Creative', 'Support', 'Outreach'];

export default function AdminTeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    position: '',
    department: 'Leadership' as TeamDepartment,
    photoUrl: '',
    linkedin: '',
    email: '',
    displayOrder: 1,
    active: true,
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchMembers = async () => {
    setIsLoading(true);
    try {
      let url = `/api/team?limit=100`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (selectedDept) url += `&department=${encodeURIComponent(selectedDept)}`;

      const res = await fetch(url).then((r) => r.json());
      if (res.success) {
        setMembers(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch team members', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [search, selectedDept]);

  const handleOpenCreateModal = () => {
    setEditingMember(null);
    setFormData({
      name: '',
      position: '',
      department: (selectedDept as TeamDepartment) || 'Leadership',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      linkedin: '',
      email: '',
      displayOrder: members.length + 1,
      active: true,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member: TeamMember) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      position: member.position,
      department: member.department,
      photoUrl: member.photoUrl || '',
      linkedin: member.linkedin || '',
      email: member.email || '',
      displayOrder: member.displayOrder,
      active: member.active,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const isEdit = !!editingMember;
      const endpoint = isEdit ? `/api/team/${editingMember.id}` : '/api/team';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error?.message || 'Failed to save team member');
        setIsSubmitting(false);
        return;
      }

      setIsModalOpen(false);
      fetchMembers();
    } catch (err: any) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await fetch(`/api/team/${deletingId}`, { method: 'DELETE' });
      fetchMembers();
    } catch (err) {
      console.error('Delete member error', err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const newMembers = [...members];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newMembers.length) return;

    // Swap displayOrder values
    const tempOrder = newMembers[index].displayOrder;
    newMembers[index].displayOrder = newMembers[targetIdx].displayOrder;
    newMembers[targetIdx].displayOrder = tempOrder;

    // Batch update backend reorder
    try {
      await fetch('/api/team/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [
            { id: newMembers[index].id, displayOrder: newMembers[index].displayOrder },
            { id: newMembers[targetIdx].id, displayOrder: newMembers[targetIdx].displayOrder },
          ],
        }),
      });
      fetchMembers();
    } catch (err) {
      console.error('Reorder error', err);
    }
  };

  const handleToggleActive = async (member: TeamMember) => {
    try {
      await fetch(`/api/team/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !member.active }),
      });
      fetchMembers();
    } catch (err) {
      console.error('Toggle active error', err);
    }
  };

  const columns: Column<TeamMember>[] = [
    {
      header: 'Order & Member',
      accessorKey: 'name',
      cell: (row) => (
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
            <img src={row.photoUrl} alt={row.name} className="h-full w-full object-cover" />
          </div>
          <div>
            <span className="font-bold text-slate-100">{row.name}</span>
            <p className="text-[11px] text-slate-400">{row.position}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Department',
      accessorKey: 'department',
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
          {row.department}
        </span>
      ),
    },
    {
      header: 'Contact & LinkedIn',
      accessorKey: 'email',
      cell: (row) => (
        <div className="text-xs space-y-0.5">
          {row.email && (
            <div className="flex items-center space-x-1 text-slate-400">
              <Mail className="w-3 h-3 text-slate-500" />
              <span>{row.email}</span>
            </div>
          )}
          {row.linkedin && (
            <a
              href={row.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 text-amber-400 hover:underline text-[11px]"
            >
              <Globe className="w-3 h-3" />
              <span>LinkedIn</span>
            </a>

          )}
        </div>
      ),
    },
    {
      header: 'Active',
      accessorKey: 'active',
      cell: (row) => (
        <button
          onClick={() => handleToggleActive(row)}
          className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
            row.active
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              : 'bg-slate-800 text-slate-500 border-slate-700'
          }`}
        >
          {row.active ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
          <span>{row.active ? 'Active' : 'Inactive'}</span>
        </button>
      ),
    },
    {
      header: 'Reorder / Actions',
      cell: (row) => {
        const index = members.findIndex((m) => m.id === row.id);
        return (
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handleMoveOrder(index, 'up')}
              disabled={index === 0}
              className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-800 disabled:opacity-30 transition-colors"
              title="Move Up"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleMoveOrder(index, 'down')}
              disabled={index === members.length - 1}
              className="p-1 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-800 disabled:opacity-30 transition-colors"
              title="Move Down"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleOpenEditModal(row)}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors ml-2"
              title="Edit Member"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setDeletingId(row.id)}
              className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete Member"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Management Module"
        description="Add, edit, reorder display hierarchy, and manage active team members across departments"
      >
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Team Member</span>
        </button>
      </PageHeader>

      {/* Department Filter Tabs */}
      <div className="flex border-b border-slate-800 space-x-2 overflow-x-auto">
        <button
          onClick={() => setSelectedDept('')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            selectedDept === ''
              ? 'border-amber-500 text-amber-400 bg-amber-500/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          All Departments ({members.length})
        </button>
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept}
            onClick={() => setSelectedDept(dept)}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
              selectedDept === dept
                ? 'border-amber-500 text-amber-400 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {dept}
          </button>
        ))}
      </div>

      {/* Team Data Table */}
      <DataTable
        columns={columns}
        data={members}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search members by name, position or department..."
        searchValue={search}
        onSearchChange={setSearch}
        isLoading={isLoading}
        emptyMessage="No team members found."
      />

      {/* Add / Edit Member Modal Drawer */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-slate-100">
                {editingMember ? 'Edit Team Member' : 'Add Team Member'}
              </h3>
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aarav Mehta"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Position / Title</label>
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g. Overall Coordinator"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value as TeamDepartment })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Photo URL</label>
                <input
                  type="text"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="aarav@ecell.com"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">LinkedIn Profile</label>
                  <input
                    type="text"
                    value={formData.linkedin}
                    onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="teamActive"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="rounded border-slate-800 bg-slate-950 text-amber-500"
                />
                <label htmlFor="teamActive" className="text-slate-300 font-semibold">
                  Active Team Member (Displayed on website)
                </label>
              </div>

              <div className="pt-2 flex justify-end space-x-3 border-t border-slate-800">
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
                  {isSubmitting ? 'Saving...' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingId}
        title="Delete Team Member"
        message="Are you sure you want to remove this member from the team directory?"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
