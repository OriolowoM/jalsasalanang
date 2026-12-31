import React from 'react';
import Link from 'next/link';
import { Camera, Calendar, Layers, MapPin } from 'lucide-react';
import type { GalleryEventStructure, GalleryEventSummary } from '@/lib/gallery-types';

interface GalleryHeroProps {
  structure: GalleryEventStructure;
  events?: GalleryEventSummary[];
}

export default function GalleryHero({ structure, events = [] }: GalleryHeroProps) {
  const { event } = structure;
  const heroBg = event.heroLargeUrl || event.heroThumbUrl;

  return (
    <section className="relative overflow-hidden bg-forest-950 text-white">
      {heroBg ? (
        <>
          <img
            src={heroBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[50%_25%] scale-105 blur-[2px] opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/80 to-forest-900/65" />
        </>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(2,124,104,0.45),transparent_55%)] bg-forest-950" />
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-display font-bold uppercase tracking-[0.2em] text-lime mb-2.5">
              <Camera className="w-3.5 h-3.5" />
              <span>Official Event Photography</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.08] text-white">
              {event.title}
            </h1>
            {event.subtitle ? (
              <p className="mt-2.5 text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                {event.subtitle}
              </p>
            ) : event.edition?.themeEnglish ? (
              <p className="mt-2.5 text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                &ldquo;{event.edition.themeEnglish}&rdquo;
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/75">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Layers className="w-4 h-4 text-gold" />
                {event.totalPhotos.toLocaleString()} Photos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-lime" />
                {event.totalSessions} {event.totalSessions === 1 ? 'Session' : 'Sessions'}
              </span>
              {event.edition?.dates && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gold-light" />
                  {event.edition.dates}
                </span>
              )}
              {event.edition?.venue && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gold-light" />
                  {event.edition.venue}
                </span>
              )}
            </div>
          </div>

          {events.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {events.map((ev) => {
                const active = ev.slug === event.slug;
                return (
                  <Link
                    key={ev.id}
                    href={`/galleries/${ev.slug}`}
                    className={`px-3.5 py-2 rounded-full text-xs font-display font-bold transition-colors whitespace-nowrap border ${
                      active
                        ? 'bg-white text-forest-950 border-white shadow-sm'
                        : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {ev.title}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
