'use client';

import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';

interface Props {
  surahNumber?: number;
  verseNumber?: number;
  surahName?: string;
  englishText?: string;
  contextNote?: string;
  alislamUrl?: string;
}

export default function QuranCitationCard({
  verseNumber = 91,
  surahName = 'Surah An-Nahl (The Bee)',
  englishText = 'Verily, Allah enjoins justice, and the doing of good to others; and giving like kindred; and forbids indecency, and evil, and rebellion. He admonishes you that you may take heed.',
  contextNote = 'Official Quranic foundation for the 72nd Jalsa Salana Nigeria 2026 Theme: "Observing Justice and Human Rights: The foundation for true Global Peace".',
  alislamUrl = 'https://www.alislam.org/quran/16:91',
}: Props) {
  return (
    <div className="my-8 sm:my-12 rounded-xl bg-[#f7f4ec] text-stone-900 p-6 sm:p-10 border border-[#c5a049]/50">
      <div className="space-y-5">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300/70 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-[#003333] text-white rounded-lg">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#9a7830] block">
                The Holy Qur&apos;an Citation
              </span>
              <span className="font-serif font-bold text-base sm:text-lg text-[#003333]">
                {surahName} · Verse {verseNumber}
              </span>
            </div>
          </div>

          <a
            href={alislamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#003333] hover:text-[#027c68] font-semibold transition-colors bg-white px-3.5 py-2 rounded-lg border border-stone-300"
          >
            <span>Read on AlIslam.org</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* English Translation */}
        <blockquote className="text-base sm:text-xl text-stone-800 leading-relaxed font-serif italic border-l-4 border-[#c5a049] pl-4 sm:pl-5 py-1">
          &ldquo;{englishText}&rdquo;
          <span className="block text-xs text-stone-500 mt-2 font-sans not-italic">
            — English Translation by Maulvi Sher Ali (ra), AlIslam.org
          </span>
        </blockquote>

        {/* Editorial Context Note */}
        {contextNote && (
          <div className="pt-1 text-xs text-stone-600 font-sans leading-relaxed">
            <strong className="text-[#003333]">Context:</strong> {contextNote}
          </div>
        )}
      </div>
    </div>
  );
}
