import React from 'react';

export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
      <div className="h-40 w-full rounded-2xl bg-white/10" />
      <div className="h-6 w-3/4 rounded-lg bg-white/10" />
      <div className="h-4 w-1/2 rounded-lg bg-white/5" />
    </div>
  );
}

export function GridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
      {Array.from({ length: count }).map((_, idx) => (
        <CardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="animate-pulse space-y-6 max-w-4xl mx-auto text-center py-20">
      <div className="h-4 w-32 mx-auto rounded-full bg-white/10" />
      <div className="h-16 w-3/4 mx-auto rounded-2xl bg-white/10" />
      <div className="h-8 w-1/2 mx-auto rounded-xl bg-white/5" />
    </div>
  );
}
