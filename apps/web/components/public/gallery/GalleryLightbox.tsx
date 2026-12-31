'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Info,
  Share2,
  X,
  Check,
  Calendar,
  Camera,
  FileImage,
} from 'lucide-react';
import type { GalleryMediaItem, GallerySinglePhoto } from '@/lib/gallery-types';

interface GalleryLightboxProps {
  photo: GalleryMediaItem | GallerySinglePhoto;
  index: number;
  total: number;
  prevPhoto?: GalleryMediaItem | null;
  nextPhoto?: GalleryMediaItem | null;
  canGoPrev: boolean;
  canGoNext: boolean;
  canonicalShareUrl: string;
  sessionLabel: string;
  dayLabel: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function GalleryLightbox({
  photo,
  index,
  total,
  prevPhoto,
  nextPhoto,
  canGoPrev,
  canGoNext,
  canonicalShareUrl,
  sessionLabel,
  dayLabel,
  onClose,
  onPrev,
  onNext,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const fullImgRef = useRef<HTMLImageElement | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  // Touch gestures: swipe left/right, swipe down to dismiss, pinch-to-zoom
  const [scale, setScale] = useState(1);
  const [dragY, setDragY] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number; dist: number; scale: number } | null>(null);

  useEffect(() => {
    const alreadyLoaded = Boolean(fullImgRef.current?.complete && fullImgRef.current.naturalWidth > 0);
    setImgLoaded(alreadyLoaded);
    setScale(1);
    setDragY(0);
  }, [photo.driveFileId]);

  // Preload adjacent images
  useEffect(() => {
    [prevPhoto?.largeUrl, nextPhoto?.largeUrl].forEach((url) => {
      if (!url) return;
      const img = new window.Image();
      img.src = url;
    });
  }, [prevPhoto?.largeUrl, nextPhoto?.largeUrl]);

  // Body + html scroll lock (prevents right-edge scrollbar strip) + focus management + keyboard nav
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' && canGoPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'ArrowRight' && canGoNext) {
        e.preventDefault();
        onNext();
      } else if (e.key === 'i' || e.key === 'I') {
        setShowInfo((v) => !v);
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [canGoNext, canGoPrev, onClose, onNext, onPrev]);

  const handleShare = useCallback(async () => {
    const shareData: ShareData = {
      title: `${sessionLabel} — ${dayLabel}`,
      text: `Photo from ${sessionLabel} (${dayLabel}) on Jalsa Salana Nigeria`,
      url: canonicalShareUrl,
    };

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(canonicalShareUrl);
        setCopiedToast(true);
        setTimeout(() => setCopiedToast(false), 2200);
      } catch {
        // Silent fallback
      }
    }
  }, [canonicalShareUrl, dayLabel, sessionLabel]);

  const getTouchDistance = (t1: React.Touch, t2: React.Touch) =>
    Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      touchStartRef.current = {
        x: 0,
        y: 0,
        dist: getTouchDistance(e.touches[0], e.touches[1]),
        scale,
      };
    } else if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        dist: 0,
        scale,
      };
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    if (e.touches.length === 2 && touchStartRef.current.dist > 0) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const nextScale = Math.min(3.2, Math.max(1, touchStartRef.current.scale * (dist / touchStartRef.current.dist)));
      setScale(nextScale);
      return;
    }
    if (e.touches.length === 1 && scale === 1) {
      const dy = e.touches[0].clientY - touchStartRef.current.y;
      if (dy > 0) {
        setDragY(dy);
      }
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.dist > 0 || scale > 1 || e.changedTouches.length === 0) {
      setDragY(0);
      return;
    }
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;

    if (dy > 110 && Math.abs(dx) < 80) {
      onClose();
      return;
    }
    if (dx < -60 && Math.abs(dy) < 80 && canGoNext) {
      onNext();
    } else if (dx > 60 && Math.abs(dy) < 80 && canGoPrev) {
      onPrev();
    }
    setDragY(0);
  };

  const downloadUrl = `/api/v1/gallery/media/${encodeURIComponent(photo.driveFileId)}/download`;
  const displayDate = photo.capturedAt || photo.driveModifiedAt;
  const formattedDate = displayDate
    ? new Date(displayDate).toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${sessionLabel} — Photo ${index + 1} of ${total}`}
      className="fixed inset-0 h-[100dvh] w-full z-50 flex flex-col bg-[#0c0a09]/95 backdrop-blur-md text-white select-none overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gradient-to-b from-black/70 to-transparent z-10">
        <div className="min-w-0 pr-4">
          <p className="text-[11px] font-display font-bold uppercase tracking-[0.16em] text-lime truncate">
            {dayLabel} · {index + 1} / {total}
          </p>
          <p className="text-sm sm:text-base font-display font-bold text-white truncate">
            {sessionLabel}
          </p>
        </div>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-lime"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Viewport */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-hidden px-2 sm:px-14"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={(e) => {
          if (e.target === e.currentTarget && scale === 1) onClose();
        }}
      >
        {canGoPrev && (
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous photo"
            className="inline-flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/45 hover:bg-black/80 border border-white/15 text-white/90 transition-colors focus:outline-none focus:ring-2 focus:ring-lime"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div
          style={{
            transform: `translate3d(0, ${dragY}px, 0) scale(${scale})`,
            opacity: dragY > 0 ? Math.max(0.45, 1 - dragY / 320) : 1,
          }}
          className="relative max-h-[76dvh] sm:max-h-[80vh] max-w-[94vw] sm:max-w-[85vw] flex items-center justify-center transition-transform duration-100 ease-out"
          onDoubleClick={() => setScale((s) => (s > 1 ? 1 : 2))}
        >
          {!imgLoaded && (
            <img
              src={photo.thumbUrl}
              width={photo.width || undefined}
              height={photo.height || undefined}
              alt=""
              aria-hidden="true"
              className="w-auto h-auto max-h-[76dvh] sm:max-h-[80vh] max-w-[94vw] sm:max-w-[85vw] object-contain blur-sm opacity-75 rounded-sm"
            />
          )}
          <img
            ref={fullImgRef}
            src={photo.largeUrl}
            width={photo.width || undefined}
            height={photo.height || undefined}
            alt={photo.altText}
            onLoad={() => setImgLoaded(true)}
            className={`w-auto h-auto max-h-[76dvh] sm:max-h-[80vh] max-w-[94vw] sm:max-w-[85vw] object-contain rounded-sm shadow-2xl transition-opacity duration-200 ${
              imgLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0 m-auto'
            }`}
          />
        </div>

        {canGoNext && (
          <button
            type="button"
            onClick={onNext}
            aria-label="Next photo"
            className="inline-flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-black/45 hover:bg-black/80 border border-white/15 text-white/90 transition-colors focus:outline-none focus:ring-2 focus:ring-lime"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Info Drawer */}
      {showInfo && (
        <div className="mx-auto mb-2 w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-black/80 backdrop-blur-md border border-white/15 px-4 py-3 text-xs text-white/85 space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <FileImage className="w-3.5 h-3.5 text-lime flex-shrink-0" />
            <span className="truncate font-semibold text-white">{photo.fileName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Camera className="w-3.5 h-3.5 text-gold flex-shrink-0" />
            <span>
              {sessionLabel} ({dayLabel}) · {photo.width}×{photo.height}px
            </span>
          </div>
          {formattedDate && (
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-gold-light flex-shrink-0" />
              <span>{formattedDate}</span>
            </div>
          )}
        </div>
      )}

      {/* Thumb-Reach Bottom Floating Action Bar (44px+ accessible touch targets) */}
      <div className="flex items-center justify-center px-4 pb-5 pt-2 z-10">
        <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-2 shadow-2xl">
          <a
            href={downloadUrl}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-teal hover:bg-teal-500 text-white text-xs font-display font-bold transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download</span>
          </a>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-display font-bold transition-colors"
          >
            {copiedToast ? (
              <>
                <Check className="w-4 h-4 text-lime" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            aria-pressed={showInfo}
            aria-label="Toggle photo details"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2.5 rounded-full text-xs font-display font-bold transition-colors ${
              showInfo ? 'bg-gold text-forest-950' : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Info className="w-4 h-4" />
            <span className="hidden xs:inline">Info</span>
          </button>
        </div>
      </div>
    </div>
  );
}
