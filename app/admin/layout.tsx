'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/admin/Sidebar';
import { Header } from '@/components/admin/Header';
import { subscribeToAuth, signOut } from '@/lib/auth-client';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    if (pathname === '/admin/login') {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = subscribeToAuth((user, loading) => {
      setCurrentUser(user);
      setAuthLoading(loading);
      if (!user && !loading) {
        router.push('/admin/login');
      }
    });
    return () => unsubscribe();
  }, [pathname, router]);

  // If visiting the login page, render children cleanly without Admin Shell
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-100 font-sans">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <span className="text-sm text-slate-400">Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null; // Will redirect shortly
  }

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Logout error', err);
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-amber-500 selection:text-slate-950">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          onLogout={handleLogout}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md">
          <div className="w-64 h-full relative">
            <Sidebar
              isCollapsed={false}
              onToggleCollapse={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </div>
          <div className="flex-1 h-full" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Header Bar */}
      <Header
        sidebarCollapsed={isCollapsed}
        onToggleMobileSidebar={() => setMobileOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Page Scroll Container */}
      <main
        className={`min-h-[calc(100vh-4rem)] p-4 md:p-8 transition-all duration-300 ${
          isCollapsed ? 'md:ml-20' : 'md:ml-64'
        }`}
      >
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
