import React from 'react';
import Link from 'next/link';
import { Camera, ImageOff } from 'lucide-react';
import type { GalleryDaySummary } from '@/lib/gallery-types';

interface SessionCardGridProps {
  eventSlug: string;
  day: GalleryDaySummary | null;
}

export default function SessionCardGrid({ eventSlug, day }: SessionCardGridProps) {
  if (!day || day.sessions.length === 0) {
    return (
      <div className="bg-white border border-surface-border rounded-2xl p-12 text-center shadow-soft">
        <ImageOff className="w-10 h-10 text-ink-light mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg text-forest">
          No sessions published yet for {day?.name || 'this day'}
        </h2>
        <p className="text-sm text-ink-muted mt-1.5 max-w-md mx-auto">
          Photos uploaded by the media team will appear here automatically once reviewed and synced.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {day.sessions.map((session) => (
        <Link
          key={session.id}
          href={`/galleries/${eventSlug}/${day.slug}/${session.slug}`}
          className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-surface-muted border border-surface-border/80 shadow-soft hover:shadow-soft-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2"
        >
          {session.coverThumbUrl ? (
            <img
              src={session.coverThumbUrl}
              alt={`${session.name} — ${day.name}`}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-[50%_20%] transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-forest-900 to-teal-800 text-white/40">
              <Camera className="w-12 h-12" />
            </div>
          )}

          {/* Soft bottom gradient scrim for legible typography */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

          {/* Frosted-glass photo count pill */}
          <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-display font-bold border border-white/15">
            <Camera className="w-3 h-3 text-lime" />
            {session.photoCount} {session.photoCount === 1 ? 'Photo' : 'Photos'}
          </span>

          {/* Session Title */}
          <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
            <p className="text-[10px] font-display font-bold uppercase tracking-[0.16em] text-white/75 mb-0.5">
              {day.name}
            </p>
            <h2 className="font-display font-bold text-lg sm:text-xl text-white leading-tight drop-shadow-sm">
              {session.name}
            </h2>
          </div>
        </Link>
      ))}
    </div>
  );
}
