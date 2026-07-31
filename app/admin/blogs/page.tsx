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
  User as UserIcon,
  Clock,
  Eye,
  Code,
  Sparkles,
  Calendar,
  X,
  FileText,
} from 'lucide-react';
import { BlogPost, BlogStatus } from '@/types/blog.types';

const BLOG_CATEGORIES = ['Venture Capital', 'Tech & AI', 'Guides', 'Startups', 'Announcements'];

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Modal & Editor state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    coverImage: '',
    category: 'Insights',
    authorName: 'E-Cell Team',
    authorRole: 'Editorial',
    readTime: '5 min read',
    excerpt: '',
    content: '',
    tags: 'Startups, Funding',
    status: 'DRAFT' as BlogStatus,
    publishedAt: '',
  });

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchBlogs = async () => {
    setIsLoading(true);
    try {
      let url = `/api/blogs?page=${page}&limit=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statusFilter) url += `&status=${encodeURIComponent(statusFilter)}`;
      if (categoryFilter) url += `&category=${encodeURIComponent(categoryFilter)}`;

      const res = await fetch(url).then((r) => r.json());
      if (res.success) {
        setBlogs(res.data);
        if (res.meta) setTotalPages(res.meta.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch blogs', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [page, search, statusFilter, categoryFilter]);

  const handleOpenCreateModal = () => {
    setEditingBlog(null);
    setFormData({
      title: '',
      slug: '',
      coverImage: '',
      category: 'Insights',
      authorName: '',
      authorRole: '',
      readTime: '',
      excerpt: '',
      content: '',
      tags: '',
      status: 'DRAFT',
      publishedAt: new Date().toISOString().split('T')[0],
    });

    setEditorMode('write');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (blog: BlogPost) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      slug: blog.slug,
      coverImage: blog.coverImage || '',
      category: blog.category || 'Insights',
      authorName: blog.authorName,
      authorRole: blog.authorRole || 'Editorial',
      readTime: blog.readTime || '5 min read',
      excerpt: blog.excerpt,
      content: blog.content,
      tags: blog.tags.join(', '),
      status: blog.status,
      publishedAt: blog.publishedAt ? blog.publishedAt.split('T')[0] : '',
    });
    setEditorMode('write');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      const isEdit = !!editingBlog;
      const endpoint = isEdit ? `/api/blogs/${editingBlog.id}` : '/api/blogs';
      const method = isEdit ? 'PUT' : 'POST';

      const tagArray = formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tags: tagArray,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error?.message || 'Failed to save blog post');
        setIsSubmitting(false);
        return;
      }

      setIsModalOpen(false);
      fetchBlogs();
    } catch (err: any) {
      setFormError('Network error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await fetch(`/api/blogs/${deletingId}`, { method: 'DELETE' });
      fetchBlogs();
    } catch (err) {
      console.error('Delete blog error', err);
    } finally {
      setDeletingId(null);
    }
  };

  const columns: Column<BlogPost>[] = [
    {
      header: 'Article Title & Category',
      accessorKey: 'title',
      cell: (row) => (
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-100">{row.title}</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">
              {row.category}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{row.excerpt}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Author & Read Time',
      accessorKey: 'authorName',
      cell: (row) => (
        <div className="text-xs text-slate-300 space-y-0.5">
          <div className="flex items-center space-x-1.5">
            <UserIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{row.authorName}</span>
          </div>
          <div className="flex items-center space-x-1 text-[11px] text-slate-500">
            <Clock className="w-3 h-3 text-slate-600" />
            <span>{row.readTime}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Publish Date',
      accessorKey: 'publishedAt',
      cell: (row) => (
        <span className="text-xs text-slate-400 font-mono">
          {row.publishedAt ? new Date(row.publishedAt).toLocaleDateString() : 'Unpublished'}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenEditModal(row)}
            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors"
            title="Edit Article"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setDeletingId(row.id)}
            className="p-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete Article"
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
        title="Expanded Blog CMS & Markdown Editor"
        description="Create and manage blog articles with live Markdown preview, category tagging, and read time estimation"
      >
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Article</span>
        </button>
      </PageHeader>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setStatusFilter('')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
              statusFilter === ''
                ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                : 'border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Statuses
          </button>
          {['DRAFT', 'PUBLISHED', 'ARCHIVED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                statusFilter === st
                  ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                  : 'border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Blogs Data Table */}
      <DataTable
        columns={columns}
        data={blogs}
        keyExtractor={(item) => item.id}
        searchPlaceholder="Search articles by title, excerpt, category, or author..."
        searchValue={search}
        onSearchChange={setSearch}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No blog posts found."
      />

      {/* Markdown Editor Modal Drawer */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-slate-100">
                  {editingBlog ? 'Edit Blog Article' : 'Create Article (Markdown Supported)'}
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
                  <label className="block text-slate-400 font-semibold mb-1">Article Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Funding Secrets for Campus Founders"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Custom Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. funding-secrets-campus-founders"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    {BLOG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Author Name</label>
                  <input
                    type="text"
                    required
                    value={formData.authorName}
                    onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Read Time</label>
                  <input
                    type="text"
                    value={formData.readTime}
                    onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
                    placeholder="e.g. 5 min read"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Cover Image URL</label>
                <input
                  type="text"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Excerpt Summary</label>
                <textarea
                  required
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Short summary for feed preview..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* MARKDOWN EDITOR & LIVE PREVIEW TABS */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400">Content (Markdown Editor)</span>
                  <div className="flex items-center space-x-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setEditorMode('write')}
                      className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg transition-colors ${
                        editorMode === 'write' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
                      }`}
                    >
                      <Code className="w-3.5 h-3.5" />
                      <span>Write Markdown</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode('preview')}
                      className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg transition-colors ${
                        editorMode === 'preview' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Live Preview</span>
                    </button>
                  </div>
                </div>

                {editorMode === 'write' ? (
                  <textarea
                    required
                    rows={8}
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="# Heading 1&#10;&#10;Write article in Markdown..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-slate-100 font-mono text-xs focus:border-amber-500 focus:outline-none"
                  />
                ) : (
                  <div className="w-full rounded-xl border border-slate-800 bg-slate-950/80 p-4 min-h-[160px] prose prose-invert max-w-none text-slate-200 text-xs overflow-y-auto">
                    {formData.content ? (
                      <div className="space-y-2 whitespace-pre-wrap font-sans leading-relaxed">
                        {formData.content}
                      </div>
                    ) : (
                      <p className="text-slate-500 italic">No content typed yet...</p>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Tags (Comma Separated)</label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="Funding, Startups, AI"
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Publication Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as BlogStatus })}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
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
                  {isSubmitting ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!deletingId}
        title="Delete Blog Post"
        message="Are you sure you want to delete this article record?"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeletingId(null)}
      />
    </div>
  );
}
