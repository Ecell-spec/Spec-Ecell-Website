'use client';

import React, { useState, useEffect } from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import { Search, Bell, User as UserIcon, LogOut, Menu, CheckCircle2 } from 'lucide-react';
import { UserWithoutPassword } from '@/types/user.types';

interface HeaderProps {
  sidebarCollapsed: boolean;
  onToggleMobileSidebar: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  sidebarCollapsed,
  onToggleMobileSidebar,
  onLogout,
}) => {
  const [user, setUser] = useState<UserWithoutPassword | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    // Fetch authenticated admin details
    fetch('/api/admin/auth/me')
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setUser(res.data);
        }
      })
      .catch((err) => console.error('Failed to load user info', err));
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl transition-all duration-300 flex items-center justify-between px-4 md:px-6 ${
        sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'
      }`}
    >
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-900"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <Breadcrumbs />
        </div>
      </div>

      {/* Right: Search, Notifications & Admin User Profile */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Global Search Bar */}
        <div className="relative hidden lg:block w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search CMS..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/60 py-2 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/50 transition-all"
          />
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-slate-950 animate-ping" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-slate-950" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-2xl z-50 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-semibold text-slate-200">System Notifications</span>
                <span className="text-[10px] text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                  Live System
                </span>
              </div>
              <div className="mt-3 space-y-2">
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60 flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-slate-200">Backend Architecture Active</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      JWT authentication and Repository Pattern successfully loaded.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Pill */}
        <div className="flex items-center space-x-3 border-l border-slate-800 pl-3 sm:pl-4">
          <div className="flex items-center space-x-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 p-0.5 shrink-0">
              <div className="h-full w-full rounded-[10px] bg-slate-950 flex items-center justify-center text-amber-400 overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <UserIcon className="w-4 h-4" />
                )}
              </div>
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-semibold text-slate-200 leading-tight">
                {user?.name || 'Admin User'}
              </span>
              <span className="text-[10px] font-medium text-amber-400 leading-tight">
                {user?.role || 'SUPER_ADMIN'}
              </span>
            </div>
          </div>

          {/* Quick Logout Button */}
          <button
            onClick={onLogout}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
