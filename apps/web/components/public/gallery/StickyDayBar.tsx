'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  const [topOffset, setTopOffset] = useState<number>(88);
  const activeRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    const measure = () => {
      const h = Math.round(header.getBoundingClientRect().height);
      if (h > 0) setTopOffset(h);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [activeDaySlug]);

  if (days.length === 0) return null;

  return (
    <nav
      aria-label="Event days"
      style={{ top: `${topOffset}px` }}
      className="sticky z-30 bg-surface-bg/95 backdrop-blur-md border-b border-surface-border shadow-[0_2px_10px_-4px_rgba(0,51,51,0.08)]"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-3 pr-6 sm:pr-0">
          {days.map((day) => {
            const isActive = day.slug === activeDaySlug;
            const isEmpty = day.photoCount === 0;
            return (
              <Link
                key={day.id}
                ref={isActive ? activeRef : undefined}
                href={`/galleries/${eventSlug}/${day.slug}`}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 px-4 min-h-[40px] py-2 rounded-full text-xs sm:text-sm font-display font-bold whitespace-nowrap transition-all duration-200 border flex-shrink-0 ${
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
        {/* Subtle right-edge scroll cue on mobile */}
        <div
          aria-hidden="true"
          className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-surface-bg to-transparent"
        />
      </div>
    </nav>
  );
}
