import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  getGalleryEventStructure,
  getGalleryPhotoByDriveId,
  getGallerySessionMedia,
} from '@/lib/api';
import { constructMetadata } from '@/lib/seo';
import StickyDayBar from '@/components/public/gallery/StickyDayBar';
import SessionGalleryClient from '@/components/public/gallery/SessionGalleryClient';
import type {
  GalleryEventStructure,
  GallerySessionMediaResponse,
  GallerySinglePhoto,
} from '@/lib/gallery-types';

export const dynamic = 'force-dynamic';

/**
 * Canonical per-photo share route for WhatsApp & social crawlers.
 * Dedicated path segment guarantees crawlers never collapse ?photo= query parameters.
 */
export async function generateMetadata({
  params,
}: {
  params: { eventSlug: string; daySlug: string; categorySlug: string; driveFileId: string };
}): Promise<Metadata> {
  const path = `/galleries/${params.eventSlug}/${params.daySlug}/${params.categorySlug}/p/${encodeURIComponent(params.driveFileId)}`;
  const photoRes = await getGalleryPhotoByDriveId(params.driveFileId).catch(() => null);
  const photo: GallerySinglePhoto | undefined = photoRes?.data;

  if (!photo) {
    return constructMetadata({
      title: 'Photo — Jalsa Salana Nigeria',
      description: 'Official event photography from Jalsa Salana Nigeria.',
      path,
      noIndex: true,
    });
  }

  return constructMetadata({
    title: `${photo.category.name} (${photo.day.name}) — ${photo.event.title}`,
    description: `Photo ${photo.index + 1} of ${photo.total} from ${photo.category.name} on ${photo.day.name} at ${photo.event.title}.`,
    path,
    image: photo.ogUrl,
  });
}

export default async function GalleryCanonicalPhotoPage({
  params,
}: {
  params: { eventSlug: string; daySlug: string; categorySlug: string; driveFileId: string };
}) {
  const [structRes, mediaRes, photoRes] = await Promise.all([
    getGalleryEventStructure(params.eventSlug).catch(() => null),
    getGallerySessionMedia(params.eventSlug, params.daySlug, params.categorySlug, 1, 40).catch(
      () => null
    ),
    getGalleryPhotoByDriveId(params.driveFileId).catch(() => null),
  ]);

  const structure: GalleryEventStructure | null = structRes?.data || null;
  const photo: GallerySinglePhoto | null = photoRes?.data || null;
  if (!structure || !mediaRes?.data || !photo) notFound();

  const initialData: GallerySessionMediaResponse = {
    ...mediaRes.data,
    pagination: mediaRes.pagination,
  };

  return (
    <div className="min-h-screen bg-surface-bg">
      <StickyDayBar
        eventSlug={structure.event.slug}
        days={structure.days}
        activeDaySlug={params.daySlug}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <SessionGalleryClient initialData={initialData} initialPhoto={photo} initialPage={1} />
      </div>
    </div>
  );
}
