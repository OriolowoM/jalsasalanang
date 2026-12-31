'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, ImageOff } from 'lucide-react';
import type { GalleryMediaItem } from '@/lib/gallery-types';

interface JustifiedPhotoGridProps {
  items: GalleryMediaItem[];
  onPhotoClick: (item: GalleryMediaItem, index: number, triggerEl: HTMLButtonElement | null) => void;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

interface LayoutRow {
  height: number;
  items: Array<{
    item: GalleryMediaItem;
    index: number;
    width: number;
    height: number;
  }>;
}

function computeJustifiedRows(
  items: GalleryMediaItem[],
  containerWidth: number,
  targetRowHeight: number,
  gap: number
): LayoutRow[] {
  if (containerWidth <= 0 || items.length === 0) return [];
  const rows: LayoutRow[] = [];
  let current: Array<{ item: GalleryMediaItem; index: number; ratio: number }> = [];
  let ratioSum = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const safeW = item.width > 0 ? item.width : 3;
    const safeH = item.height > 0 ? item.height : 2;
    const ratio = Math.min(2.6, Math.max(0.5, safeW / safeH));
    current.push({ item, index: i, ratio });
    ratioSum += ratio;

    const availableWidth = containerWidth - gap * (current.length - 1);
    const projectedHeight = availableWidth / ratioSum;
    if (projectedHeight <= targetRowHeight && current.length >= 1) {
      const clampedHeight = Math.max(110, projectedHeight);
      rows.push({
        height: clampedHeight,
        items: current.map((c) => ({
          item: c.item,
          index: c.index,
          width: c.ratio * clampedHeight,
          height: clampedHeight,
        })),
      });
      current = [];
      ratioSum = 0;
    }
  }

  // Cap trailing row height so a single lonely photo never stretches edge-to-edge
  if (current.length > 0) {
    const availableWidth = containerWidth - gap * (current.length - 1);
    const maxLastRowHeight = targetRowHeight * 1.2;
    const naturalHeight = availableWidth / ratioSum;
    const finalHeight = Math.min(maxLastRowHeight, naturalHeight);
    rows.push({
      height: finalHeight,
      items: current.map((c) => ({
        item: c.item,
        index: c.index,
        width: c.ratio * finalHeight,
        height: finalHeight,
      })),
    });
  }

  return rows;
}

function PhotoTile({
  item,
  index,
  style,
  eager,
  highPriority,
  onClick,
}: {
  item: GalleryMediaItem;
  index: number;
  style?: React.CSSProperties;
  eager: boolean;
  highPriority: boolean;
  onClick: (el: HTMLButtonElement | null) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Catch images that finished decoding before React hydration attached onLoad
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [item.thumbUrl]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => onClick(btnRef.current)}
      style={style}
      aria-label={`View ${item.altText}`}
      className="group relative block overflow-hidden rounded-lg bg-surface-muted focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 flex-shrink-0 transition-shadow duration-200 hover:shadow-soft-lg"
    >
      {/* Smooth skeleton shimmer fading out on decode */}
      {!loaded && !errored && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-surface-muted via-white/70 to-surface-muted animate-pulse"
        />
      )}

      {errored ? (
        <div className="absolute inset-0 flex items-center justify-center text-ink-light bg-surface-muted">
          <ImageOff className="w-6 h-6" />
        </div>
      ) : (
        <img
          ref={imgRef}
          src={item.thumbUrl}
          alt={item.altText}
          width={item.width}
          height={item.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={highPriority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover object-[50%_14%] transition-all duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200"
      />
    </button>
  );
}

export default function JustifiedPhotoGrid({
  items,
  onPhotoClick,
  hasMore,
  loadingMore,
  onLoadMore,
}: JustifiedPhotoGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const gap = containerWidth > 0 && containerWidth < 640 ? 6 : 10;
  const targetRowHeight = containerWidth > 0 && containerWidth < 640 ? 170 : containerWidth < 1024 ? 220 : 255;

  const rows = useMemo(
    () => computeJustifiedRows(items, containerWidth, targetRowHeight, gap),
    [items, containerWidth, targetRowHeight, gap]
  );

  if (items.length === 0) {
    return (
      <div className="bg-white border border-surface-border rounded-2xl p-12 text-center shadow-soft">
        <ImageOff className="w-10 h-10 text-ink-light mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg text-forest">
          No photos available in this session yet
        </h2>
        <p className="text-sm text-ink-muted mt-1.5">
          Check back soon as new photographs from the convention are synced.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full">
      {/* SSR & pre-hydration fallback: preserves exact aspect ratios with zero CLS */}
      {containerWidth === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-2.5">
          {items.map((item, index) => (
            <PhotoTile
              key={item.driveFileId}
              item={item}
              index={index}
              eager={index < 12}
              highPriority={index < 4}
              style={{ aspectRatio: `${item.width || 3} / ${item.height || 2}` }}
              onClick={(el) => onPhotoClick(item, index, el)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col" style={{ gap }}>
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-stretch" style={{ gap }}>
              {row.items.map(({ item, index, width, height }) => (
                <PhotoTile
                  key={item.driveFileId}
                  item={item}
                  index={index}
                  eager={index < 12}
                  highPriority={index < 4}
                  style={{ width, height }}
                  onClick={(el) => onPhotoClick(item, index, el)}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-forest hover:bg-teal text-white font-display font-bold text-sm shadow-soft transition-colors disabled:opacity-60"
          >
            {loadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading more photos...</span>
              </>
            ) : (
              <span>Load more photos</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
