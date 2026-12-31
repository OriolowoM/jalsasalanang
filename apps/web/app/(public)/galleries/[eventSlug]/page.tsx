import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getGalleryEvents, getGalleryEventStructure } from '@/lib/api';
import { constructMetadata } from '@/lib/seo';
import GalleryHero from '@/components/public/gallery/GalleryHero';
import StickyDayBar from '@/components/public/gallery/StickyDayBar';
import SessionCardGrid from '@/components/public/gallery/SessionCardGrid';
import type { GalleryEventStructure, GalleryEventSummary } from '@/lib/gallery-types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { eventSlug: string };
}): Promise<Metadata> {
  const structRes = await getGalleryEventStructure(params.eventSlug).catch(() => null);
  const data: GalleryEventStructure | undefined = structRes?.data;
  if (!data) {
    return constructMetadata({
      title: 'Event Gallery — Jalsa Salana Nigeria',
      description: 'Official event photography from Jalsa Salana Nigeria.',
      path: `/galleries/${params.eventSlug}`,
    });
  }
  return constructMetadata({
    title: `${data.event.title} — Event Gallery`,
    description:
      data.event.subtitle ||
      `Explore ${data.event.totalPhotos.toLocaleString()} official photographs across ${data.event.totalSessions} sessions from ${data.event.title}.`,
    path: `/galleries/${data.event.slug}`,
    image: data.event.heroOgUrl || undefined,
  });
}

export default async function GalleryEventPage({
  params,
}: {
  params: { eventSlug: string };
}) {
  const [eventsRes, structRes] = await Promise.all([
    getGalleryEvents().catch(() => ({ data: [] })),
    getGalleryEventStructure(params.eventSlug).catch(() => null),
  ]);

  const structure: GalleryEventStructure | null = structRes?.data || null;
  if (!structure) notFound();

  const events: GalleryEventSummary[] = eventsRes?.data || [];
  const defaultDay =
    structure.days.find((d) => d.slug === structure.event.defaultDaySlug) ??
    structure.days[0] ??
    null;

  return (
    <div className="min-h-screen bg-surface-bg">
      <GalleryHero structure={structure} events={events} />
      <StickyDayBar
        eventSlug={structure.event.slug}
        days={structure.days}
        activeDaySlug={defaultDay?.slug || ''}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <SessionCardGrid eventSlug={structure.event.slug} day={defaultDay} />
      </div>
    </div>
  );
}
