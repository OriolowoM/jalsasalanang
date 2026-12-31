import React from 'react';
import Image from 'next/image';
import { Camera, User } from 'lucide-react';
import { getGalleries, getGalleryEvents, getGalleryEventStructure } from '@/lib/api';
import { constructMetadata } from '@/lib/seo';
import GalleryHero from '@/components/public/gallery/GalleryHero';
import StickyDayBar from '@/components/public/gallery/StickyDayBar';
import SessionCardGrid from '@/components/public/gallery/SessionCardGrid';
import type { GalleryEventStructure, GalleryEventSummary } from '@/lib/gallery-types';

export const dynamic = 'force-dynamic';

export const metadata = constructMetadata({
  title: 'Photography & Event Galleries — Jalsa Salana Nigeria',
  description:
    'Browse official photography from the 72nd Jalsa Salana Nigeria 2026 and historical convention archives.',
  path: '/galleries',
});

export default async function GalleriesLandingPage() {
  const [eventsRes, legacyRes] = await Promise.all([
    getGalleryEvents().catch(() => ({ data: [] })),
    getGalleries().catch(() => ({ data: [] })),
  ]);

  const events: GalleryEventSummary[] = eventsRes?.data || [];
  const legacyGalleries: any[] = legacyRes?.data || [];
  const activeEvent = events[0] || null;

  let structure: GalleryEventStructure | null = null;
  if (activeEvent) {
    const structRes = await getGalleryEventStructure(activeEvent.slug).catch(() => null);
    structure = structRes?.data || null;
  }

  const defaultDay = structure
    ? structure.days.find((d) => d.slug === structure!.event.defaultDaySlug) ?? structure.days[0] ?? null
    : null;

  return (
    <div className="min-h-screen bg-surface-bg">
      {structure ? (
        <>
          <GalleryHero structure={structure} events={events} />
          <StickyDayBar
            eventSlug={structure.event.slug}
            days={structure.days}
            activeDaySlug={defaultDay?.slug || ''}
          />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <SessionCardGrid eventSlug={structure.event.slug} day={defaultDay} />
          </div>
        </>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-6">
          <div className="pb-6 border-b-2 border-primary">
            <span className="text-xs font-display font-extrabold uppercase tracking-widest text-gold-dark block mb-1">
              Visual Media
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-forest tracking-tight">
              Photography &amp; Historical Archives
            </h1>
            <p className="text-sm text-ink-muted mt-2 max-w-3xl leading-relaxed">
              Official photographic chronicles capturing convention marquees, congregational prayers, volunteer service, and historic assemblies.
            </p>
          </div>
        </div>
      )}

      {/* Existing Legacy Manual Archive Albums */}
      {legacyGalleries.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 border-t border-surface-border">
          <div className="mb-8">
            <span className="text-[11px] font-display font-bold uppercase tracking-[0.2em] text-teal block mb-1">
              Archives
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-forest tracking-tight">
              Historical Photo Albums
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {legacyGalleries.map((gallery: any) => (
              <article
                id={gallery.slug}
                key={gallery.id}
                className="bg-white rounded-2xl overflow-hidden border border-surface-border shadow-soft flex flex-col justify-between group hover:shadow-soft-lg transition-all"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-surface-muted overflow-hidden">
                    <Image
                      src={
                        gallery.coverImage ||
                        gallery.photos?.[0]?.url ||
                        '/images/jalsa_gallery/jalsa-main-stage-keynote-podium.jpg'
                      }
                      alt={gallery.title}
                      fill
                      className="object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm flex items-center gap-1">
                        <Camera className="w-3 h-3 text-lime" />
                        {gallery.photosCount || gallery.photos?.length || 0} Photos
                      </span>
                      {gallery.edition && (
                        <span className="px-2 py-0.5 rounded-full bg-gold/95 text-forest-950 text-[10px] font-extrabold uppercase">
                          {gallery.edition.year}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="font-display font-bold text-lg text-forest leading-snug mb-2">
                      {gallery.title}
                    </h3>
                    {gallery.description && (
                      <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed mb-3">
                        {gallery.description}
                      </p>
                    )}
                    {gallery.photographer && (
                      <div className="flex items-center gap-1.5 text-xs text-ink-light">
                        <User className="w-3.5 h-3.5 text-teal" />
                        <span>{gallery.photographer}</span>
                      </div>
                    )}
                  </div>
                </div>

                {gallery.photos?.length > 0 && (
                  <div className="px-5 pb-5 pt-2 border-t border-surface-border/60">
                    <div className="grid grid-cols-4 gap-2">
                      {gallery.photos.slice(0, 4).map((p: any, idx: number) => (
                        <div
                          key={p.id || idx}
                          className="relative aspect-square rounded-lg overflow-hidden bg-surface-muted"
                        >
                          <Image src={p.url} alt="" fill className="object-cover object-[50%_20%]" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
