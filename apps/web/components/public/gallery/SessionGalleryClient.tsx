'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import JustifiedPhotoGrid from './JustifiedPhotoGrid';
import GalleryLightbox from './GalleryLightbox';
import type {
  GalleryMediaItem,
  GallerySessionMediaResponse,
  GallerySinglePhoto,
} from '@/lib/gallery-types';

interface SessionGalleryClientProps {
  initialData: GallerySessionMediaResponse;
  initialPhoto?: GallerySinglePhoto | null;
  initialPage?: number;
  baseCanonicalOrigin?: string;
}

export default function SessionGalleryClient({
  initialData,
  initialPhoto = null,
  initialPage = 1,
  baseCanonicalOrigin = 'https://jalsasalana.ng',
}: SessionGalleryClientProps) {
  const [items, setItems] = useState<GalleryMediaItem[]>(initialData.items);
  const [page, setPage] = useState<number>(initialPage);
  const [hasMore, setHasMore] = useState<boolean>(initialData.pagination.hasMore);
  const [total, setTotal] = useState<number>(initialData.pagination.total);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const [activePhoto, setActivePhoto] = useState<GalleryMediaItem | GallerySinglePhoto | null>(initialPhoto);
  const [activeMeta, setActiveMeta] = useState<{
    index: number;
    prevId: string | null;
    nextId: string | null;
  } | null>(
    initialPhoto
      ? {
          index: initialPhoto.index,
          prevId: initialPhoto.prevDriveFileId,
          nextId: initialPhoto.nextDriveFileId,
        }
      : null
  );
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const categoryPath = `/galleries/${initialData.event.slug}/${initialData.day.slug}/${initialData.category.slug}`;

  // Sync ?photo= query param if arriving directly on the category page
  useEffect(() => {
    if (initialPhoto) return;
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const photoParam = params.get('photo');
    if (!photoParam) return;
    const idx = items.findIndex((i) => i.driveFileId === photoParam);
    if (idx >= 0) {
      setActivePhoto(items[idx]);
      setActiveMeta({
        index: idx,
        prevId: idx > 0 ? items[idx - 1].driveFileId : null,
        nextId: idx < items.length - 1 ? items[idx + 1].driveFileId : null,
      });
    } else {
      fetch(`/api/v1/gallery/media/${encodeURIComponent(photoParam)}`)
        .then((r) => r.json())
        .then((json) => {
          if (json?.success && json.data) {
            const p: GallerySinglePhoto = json.data;
            setActivePhoto(p);
            setActiveMeta({
              index: p.index,
              prevId: p.prevDriveFileId,
              nextId: p.nextDriveFileId,
            });
          }
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncBrowserUrl = useCallback(
    (photoId: string | null, pageNum?: number) => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams();
      const targetPage = pageNum ?? page;
      if (targetPage > 1) params.set('page', String(targetPage));
      if (photoId) params.set('photo', photoId);
      const qs = params.toString();
      window.history.replaceState(null, '', `${categoryPath}${qs ? `?${qs}` : ''}`);
    },
    [categoryPath, page]
  );

  const openPhotoAtIndex = useCallback(
    (item: GalleryMediaItem, index: number, triggerEl: HTMLButtonElement | null) => {
      lastTriggerRef.current = triggerEl;
      setActivePhoto(item);
      setActiveMeta({
        index,
        prevId: index > 0 ? items[index - 1].driveFileId : null,
        nextId: index < items.length - 1 ? items[index + 1].driveFileId : null,
      });
      syncBrowserUrl(item.driveFileId);
    },
    [items, syncBrowserUrl]
  );

  const handleCloseLightbox = useCallback(() => {
    setActivePhoto(null);
    setActiveMeta(null);
    syncBrowserUrl(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, [syncBrowserUrl]);

  const navigateById = useCallback(
    async (targetId: string | null) => {
      if (!targetId) return;
      const localIdx = items.findIndex((i) => i.driveFileId === targetId);
      if (localIdx >= 0) {
        setActivePhoto(items[localIdx]);
        setActiveMeta({
          index: localIdx,
          prevId: localIdx > 0 ? items[localIdx - 1].driveFileId : null,
          nextId: localIdx < items.length - 1 ? items[localIdx + 1].driveFileId : null,
        });
        syncBrowserUrl(targetId);
        return;
      }

      // Lazy single-photo fetch when stepping past currently loaded pages
      try {
        const res = await fetch(`/api/v1/gallery/media/${encodeURIComponent(targetId)}`);
        const json = await res.json();
        if (json?.success && json.data) {
          const p: GallerySinglePhoto = json.data;
          setActivePhoto(p);
          setActiveMeta({
            index: p.index,
            prevId: p.prevDriveFileId,
            nextId: p.nextDriveFileId,
          });
          syncBrowserUrl(p.driveFileId);
        }
      } catch {
        // Ignore transient failure
      }
    },
    [items, syncBrowserUrl]
  );

  const handleLoadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      const res = await fetch(
        `/api/v1/gallery/${encodeURIComponent(initialData.event.slug)}/${encodeURIComponent(initialData.day.slug)}/${encodeURIComponent(initialData.category.slug)}/media?page=${nextPage}&limit=${initialData.pagination.limit}`
      );
      const json = await res.json();
      if (json?.success && json.data?.items) {
        setItems((prev) => {
          const seen = new Set(prev.map((x) => x.driveFileId));
          const uniqueNew = (json.data.items as GalleryMediaItem[]).filter(
            (x) => !seen.has(x.driveFileId)
          );
          return [...prev, ...uniqueNew];
        });
        setPage(nextPage);
        setHasMore(Boolean(json.pagination?.hasMore));
        setTotal(json.pagination?.total ?? total);
        syncBrowserUrl(activePhoto?.driveFileId ?? null, nextPage);
      }
    } catch {
      // Keep current grid intact
    } finally {
      setLoadingMore(false);
    }
  }, [
    activePhoto?.driveFileId,
    hasMore,
    initialData.category.slug,
    initialData.day.slug,
    initialData.event.slug,
    initialData.pagination.limit,
    loadingMore,
    page,
    syncBrowserUrl,
    total,
  ]);

  const activeIdx = activeMeta?.index ?? 0;
  const prevId =
    activeMeta?.prevId ??
    (activeIdx > 0 && activeIdx - 1 < items.length ? items[activeIdx - 1]?.driveFileId : null);
  const nextId =
    activeMeta?.nextId ??
    (activeIdx + 1 < items.length
      ? items[activeIdx + 1]?.driveFileId
      : hasMore
        ? null
        : null);

  const prevPhotoObj = prevId ? items.find((i) => i.driveFileId === prevId) ?? null : null;
  const nextPhotoObj = nextId ? items.find((i) => i.driveFileId === nextId) ?? null : null;

  return (
    <div>
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-ink-muted">
        <Link href="/galleries" className="hover:text-teal transition-colors font-medium">
          Galleries
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-ink-light" />
        <Link
          href={`/galleries/${initialData.event.slug}`}
          className="hover:text-teal transition-colors font-medium"
        >
          {initialData.event.title}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-ink-light" />
        <Link
          href={`/galleries/${initialData.event.slug}/${initialData.day.slug}`}
          className="hover:text-teal transition-colors font-medium"
        >
          {initialData.day.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-ink-light" />
        <span className="font-display font-bold text-forest">{initialData.category.name}</span>
      </nav>

      {/* Session Heading */}
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-surface-border">
        <div>
          <p className="text-[11px] font-display font-bold uppercase tracking-[0.18em] text-teal">
            {initialData.day.name}
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-forest tracking-tight">
            {initialData.category.name}
          </h2>
        </div>
        <span className="text-xs sm:text-sm text-ink-muted font-medium">
          Showing {items.length} of {total.toLocaleString()} {total === 1 ? 'photo' : 'photos'}
        </span>
      </div>

      {/* Justified Grid */}
      <JustifiedPhotoGrid
        items={items}
        onPhotoClick={openPhotoAtIndex}
        hasMore={hasMore}
        loadingMore={loadingMore}
        onLoadMore={handleLoadMore}
      />

      {/* Lightbox */}
      {activePhoto && (
        <GalleryLightbox
          photo={activePhoto}
          index={activeIdx}
          total={total}
          prevPhoto={prevPhotoObj}
          nextPhoto={nextPhotoObj}
          canGoPrev={Boolean(prevId)}
          canGoNext={Boolean(nextId)}
          canonicalShareUrl={`${baseCanonicalOrigin}${categoryPath}/p/${encodeURIComponent(activePhoto.driveFileId)}`}
          sessionLabel={initialData.category.name}
          dayLabel={initialData.day.name}
          onClose={handleCloseLightbox}
          onPrev={() => navigateById(prevId)}
          onNext={() => navigateById(nextId)}
        />
      )}
    </div>
  );
}
