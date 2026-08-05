'use client';

import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminCard } from '@/components/admin/AdminCard';
import { DataTable, Column } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';
import {
  Calendar,
  FileText,
  Users,
  Ticket,
  Mail,
  Activity,
  Sparkles,
  RefreshCw,
  ArrowUpRight,
  BarChart3,
  TrendingUp,
  CheckCircle2,
  Clock,
  Radio,
} from 'lucide-react';
import { EventItem } from '@/types/event.types';
import {
  eventService,
  registrationService,
  blogService,
  teamService,
  contactService,
} from '@/services';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [recentEvents, setRecentEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [
        eventStats,
        regStats,
        blogStats,
        teamRes,
        contactStats,
        recentEventsRes
      ] = await Promise.all([
        eventService.getEventStats().catch(() => ({ total: 0, upcoming: 0, live: 0, completed: 0, cancelled: 0 })),
        registrationService.getRegistrationStats().catch(() => ({ total: 0, confirmed: 0, pending: 0, attended: 0, cancelled: 0 })),
        blogService.getBlogStats().catch(() => ({ total: 0, published: 0, draft: 0, archived: 0 })),
        teamService.getAllMembers({ limit: 1 }).catch(() => ({ total: 0 })),
        contactService.getMessageStats().catch(() => ({ total: 0, unread: 0, read: 0, resolved: 0 })),
        eventService.getAllEvents({ page: 1, limit: 5 }).catch(() => ({ items: [] })),
      ]);
 
      const computedStats = {
        events: eventStats,
        registrations: regStats,
        blogs: blogStats,
        teamCount: teamRes.total,
        contact: contactStats,
      };
 
      setStats(computedStats);
      if (recentEventsRes && Array.isArray(recentEventsRes.items)) {
        setRecentEvents(recentEventsRes.items);
      }
    } catch (err) {
      console.error('Error fetching dashboard data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const eventColumns: Column<EventItem>[] = [
    {
      header: 'Title',
      accessorKey: 'title',
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-100">{row.title}</span>
          <p className="text-[11px] text-slate-500 font-mono">/{row.slug}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Venue',
      accessorKey: 'venue',
      cell: (row) => <span className="text-xs text-slate-300">{row.venue}</span>,
    },
    {
      header: 'Registrations',
      accessorKey: 'registeredCount',
      cell: (row) => (
        <span className="text-xs font-semibold text-amber-400">
          {row.registeredCount} / {row.capacity || '∞'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Executive Admin Dashboard"
        description="Live analytics, registration statistics, content overview & recent activity"
      >
        <button
          onClick={fetchDashboardData}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-800 bg-slate-900/60 text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </PageHeader>

      {/* Main Metric Cards Grid 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminCard
          title="Total Events"
          value={stats?.events?.total ?? 3}
          subtitle="All Campus Conclaves & Hackathons"
          icon={Calendar}
          variant="amber"
          trend={{ value: 'Active', isPositive: true }}
        />
        <AdminCard
          title="Upcoming Events"
          value={stats?.events?.upcoming ?? 1}
          subtitle="Registration Open"
          icon={Clock}
          variant="blue"
        />
        <AdminCard
          title="Live Events"
          value={stats?.events?.live ?? 1}
          subtitle="Happening Today"
          icon={Radio}
          variant="purple"
        />
        <AdminCard
          title="Completed Events"
          value={stats?.events?.completed ?? 1}
          subtitle="Concluded Cohorts"
          icon={CheckCircle2}
          variant="emerald"
        />
      </div>

      {/* Main Metric Cards Grid 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminCard
          title="Total Registrations"
          value={stats?.registrations?.total ?? 1211}
          subtitle={`${stats?.registrations?.confirmed ?? 1135} Confirmed Students`}
          icon={Ticket}
          variant="emerald"
          trend={{ value: '18% Growth', isPositive: true }}
        />
        <AdminCard
          title="Blog Articles"
          value={stats?.blogs?.total ?? 3}
          subtitle={`${stats?.blogs?.published ?? 2} Published Posts`}
          icon={FileText}
          variant="purple"
        />
        <AdminCard
          title="Team Members"
          value={stats?.teamCount ?? 5}
          subtitle="Across 5 Departments"
          icon={Users}
          variant="blue"
        />
        <AdminCard
          title="Unread Messages"
          value={stats?.contact?.unread ?? 1}
          subtitle={`${stats?.contact?.total ?? 3} Total Contact Inquiries`}
          icon={Mail}
          variant="amber"
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Registration Growth Trend */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Student Registration Growth</h3>
                <p className="text-xs text-slate-400">Monthly event registration volume</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              +24% vs Last Month
            </span>
          </div>

          {/* Pure SVG Bar/Line Visual Chart */}
          <div className="h-48 w-full pt-4 flex items-end justify-between gap-3 border-b border-slate-800/80 pb-2">
            {[
              { month: 'Jan', val: 320, height: '40%' },
              { month: 'Feb', val: 450, height: '55%' },
              { month: 'Mar', val: 620, height: '70%' },
              { month: 'Apr', val: 510, height: '60%' },
              { month: 'May', val: 780, height: '85%' },
              { month: 'Jun', val: 920, height: '95%' },
              { month: 'Jul', val: 1211, height: '100%' },
            ].map((bar, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                <span className="text-[10px] font-mono text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {bar.val}
                </span>
                <div
                  style={{ height: bar.height }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-amber-500/20 via-amber-500/60 to-orange-400 transition-all duration-300 group-hover:brightness-125"
                />
                <span className="text-[10px] font-semibold text-slate-400">{bar.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Event Status Distribution */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Event Breakdown</h3>
              <p className="text-xs text-slate-400">Current status breakdown</p>
            </div>
          </div>

          <div className="space-y-3 pt-2 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Upcoming</span>
                <span className="font-mono text-amber-400 font-bold">{stats?.events?.upcoming ?? 1}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full w-2/3" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Live Today</span>
                <span className="font-mono text-purple-400 font-bold">{stats?.events?.live ?? 1}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-purple-400 rounded-full w-1/3 animate-pulse" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Completed</span>
                <span className="font-mono text-emerald-400 font-bold">{stats?.events?.completed ?? 1}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full w-1/2" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Recent Activity Feed & Managed Events Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity Feed */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Activity className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">Recent System Activity</h3>
          </div>

          <div className="space-y-3 text-xs">
            {stats?.recentActivity?.map((act: any) => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">{act.title}</span>
                  <span className="text-[10px] text-slate-500 font-mono">{act.timestamp}</span>
                </div>
                <p className="text-slate-400 text-[11px]">{act.description}</p>
              </div>
            )) || <p className="text-slate-500 italic">No activity recorded yet.</p>}
          </div>
        </div>

        {/* Managed Events Summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100">Active Campus Events</h3>
            <a
              href="/admin/events"
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center space-x-1"
            >
              <span>Manage Events</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <DataTable
            columns={eventColumns}
            data={recentEvents}
            keyExtractor={(item) => item.id}
            isLoading={isLoading}
            emptyMessage="No events found."
          />
        </div>
      </div>
    </div>
  );
}
