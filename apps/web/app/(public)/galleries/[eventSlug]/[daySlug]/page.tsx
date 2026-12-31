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
  params: { eventSlug: string; daySlug: string };
}): Promise<Metadata> {
  const structRes = await getGalleryEventStructure(params.eventSlug).catch(() => null);
  const data: GalleryEventStructure | undefined = structRes?.data;
  const day = data?.days.find((d) => d.slug === params.daySlug);

  if (!data || !day) {
    return constructMetadata({
      title: 'Event Gallery — Jalsa Salana Nigeria',
      description: 'Official event photography from Jalsa Salana Nigeria.',
      path: `/galleries/${params.eventSlug}/${params.daySlug}`,
    });
  }

  return constructMetadata({
    title: `${day.name} — ${data.event.title} Photos`,
    description: `Browse ${day.photoCount.toLocaleString()} photographs from ${day.name} across ${day.sessions.length} sessions at ${data.event.title}.`,
    path: `/galleries/${data.event.slug}/${day.slug}`,
    image: day.coverOgUrl || data.event.heroOgUrl || undefined,
  });
}

export default async function GalleryDayPage({
  params,
}: {
  params: { eventSlug: string; daySlug: string };
}) {
  const [eventsRes, structRes] = await Promise.all([
    getGalleryEvents().catch(() => ({ data: [] })),
    getGalleryEventStructure(params.eventSlug).catch(() => null),
  ]);

  const structure: GalleryEventStructure | null = structRes?.data || null;
  if (!structure) notFound();

  const activeDay = structure.days.find((d) => d.slug === params.daySlug);
  if (!activeDay) notFound();

  const events: GalleryEventSummary[] = eventsRes?.data || [];

  return (
    <div className="min-h-screen bg-surface-bg">
      <GalleryHero structure={structure} events={events} />
      <StickyDayBar
        eventSlug={structure.event.slug}
        days={structure.days}
        activeDaySlug={activeDay.slug}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <SessionCardGrid eventSlug={structure.event.slug} day={activeDay} />
      </div>
    </div>
  );
}
