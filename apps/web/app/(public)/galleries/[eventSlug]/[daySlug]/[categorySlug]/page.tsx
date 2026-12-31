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

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { eventSlug: string; daySlug: string; categorySlug: string };
  searchParams: { photo?: string };
}): Promise<Metadata> {
  const path = `/galleries/${params.eventSlug}/${params.daySlug}/${params.categorySlug}`;

  if (searchParams?.photo) {
    const photoRes = await getGalleryPhotoByDriveId(searchParams.photo).catch(() => null);
    const photo: GallerySinglePhoto | undefined = photoRes?.data;
    if (photo) {
      return constructMetadata({
        title: `${photo.category.name} (${photo.day.name}) — ${photo.event.title}`,
        description: `Photo ${photo.index + 1} of ${photo.total} from ${photo.category.name} on ${photo.day.name} at ${photo.event.title}.`,
        path: `${path}/p/${encodeURIComponent(photo.driveFileId)}`,
        image: photo.ogUrl,
      });
    }
  }

  const mediaRes = await getGallerySessionMedia(
    params.eventSlug,
    params.daySlug,
    params.categorySlug,
    1,
    1
  ).catch(() => null);

  const data: GallerySessionMediaResponse | undefined = mediaRes?.data
    ? { ...mediaRes.data, pagination: mediaRes.pagination }
    : undefined;

  if (!data) {
    return constructMetadata({
      title: 'Session Photos — Jalsa Salana Nigeria',
      description: 'Official event photography from Jalsa Salana Nigeria.',
      path,
    });
  }

  return constructMetadata({
    title: `${data.category.name} (${data.day.name}) — ${data.event.title}`,
    description: `Browse ${data.pagination.total.toLocaleString()} official photographs from ${data.category.name} on ${data.day.name} at ${data.event.title}.`,
    path,
    image: data.category.coverOgUrl || data.items[0]?.ogUrl || undefined,
  });
}

export default async function GallerySessionPage({
  params,
  searchParams,
}: {
  params: { eventSlug: string; daySlug: string; categorySlug: string };
  searchParams: { page?: string; photo?: string };
}) {
  const page = Math.max(1, parseInt(searchParams?.page || '1', 10) || 1);

  const [structRes, mediaRes, photoRes] = await Promise.all([
    getGalleryEventStructure(params.eventSlug).catch(() => null),
    getGallerySessionMedia(params.eventSlug, params.daySlug, params.categorySlug, page, 40).catch(
      () => null
    ),
    searchParams?.photo
      ? getGalleryPhotoByDriveId(searchParams.photo).catch(() => null)
      : Promise.resolve(null),
  ]);

  const structure: GalleryEventStructure | null = structRes?.data || null;
  if (!structure || !mediaRes?.data) notFound();

  const initialData: GallerySessionMediaResponse = {
    ...mediaRes.data,
    pagination: mediaRes.pagination,
  };
  const initialPhoto: GallerySinglePhoto | null = photoRes?.data || null;

  return (
    <div className="min-h-screen bg-surface-bg">
      <StickyDayBar
        eventSlug={structure.event.slug}
        days={structure.days}
        activeDaySlug={params.daySlug}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <SessionGalleryClient
          initialData={initialData}
          initialPhoto={initialPhoto}
          initialPage={page}
        />
      </div>
    </div>
  );
}
