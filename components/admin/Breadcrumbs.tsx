'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';

export const Breadcrumbs: React.FC = () => {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  // Filter out 'admin' if we want clean path segments or keep it
  const breadcrumbItems = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');
    const label = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
    const isLast = index === segments.length - 1;

    return { href, label, isLast };
  });

  return (
    <nav aria-label="Breadcrumb" className="flex items-center text-sm font-medium text-slate-400">
      <ol className="flex items-center space-x-2">
        <li>
          <Link
            href="/admin/dashboard"
            className="flex items-center text-slate-400 hover:text-slate-200 transition-colors"
          >
            <Home className="w-4 h-4" />
          </Link>
        </li>
        {breadcrumbItems.map((item, idx) => (
          <li key={item.href} className="flex items-center space-x-2">
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            {item.isLast ? (
              <span className="text-slate-200 font-semibold">{item.label}</span>
            ) : (
              <Link href={item.href} className="hover:text-slate-200 transition-colors">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};
