'use client';

import React from 'react';
import Link from 'next/link';
import type { GalleryDaySummary } from '@/lib/gallery-types';

interface StickyDayBarProps {
  eventSlug: string;
  days: GalleryDaySummary[];
  activeDaySlug: string;
}

export default function StickyDayBar({
  eventSlug,
  days,
  activeDaySlug,
}: StickyDayBarProps) {
  if (days.length === 0) return null;

  return (
    <nav
      aria-label="Event days"
      className="sticky top-[88px] sm:top-[116px] z-30 bg-surface-bg/95 backdrop-blur-md border-b border-surface-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-3">
          {days.map((day) => {
            const isActive = day.slug === activeDaySlug;
            const isEmpty = day.photoCount === 0;
            return (
              <Link
                key={day.id}
                href={`/galleries/${eventSlug}/${day.slug}`}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-display font-bold whitespace-nowrap transition-all duration-200 border ${
                  isActive
                    ? 'bg-forest text-white border-forest shadow-soft'
                    : isEmpty
                      ? 'bg-surface-muted/70 text-ink-muted border-surface-border/70 hover:text-forest hover:border-teal/40'
                      : 'bg-white text-ink border-surface-border hover:border-teal hover:text-teal'
                }`}
              >
                <span>{day.name}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-surface-muted text-ink-muted'
                  }`}
                >
                  {day.photoCount}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
