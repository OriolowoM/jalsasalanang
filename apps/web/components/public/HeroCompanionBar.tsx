'use client';

import React, { useState, useEffect } from 'react';
import { Search, ArrowRight, HelpCircle } from 'lucide-react';

export default function HeroCompanionBar() {
  const [mounted, setMounted] = useState(false);
  const samplePrompts = [
    'What is the theme of 72nd Jalsa 2026?',
    'What is the Friday opening schedule and Flag Hoisting time?',
    'What are the recommended travel routes to Ilaro?',
    'How do I book a stall at Jalsa Market 2026?',
    'How do I register my family online?',
  ];
  const [activePromptIndex, setActivePromptIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setActivePromptIndex((prev) => (prev + 1) % samplePrompts.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const openAssistant = (initialQuery?: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('open-jalsa-ai', {
          detail: { query: initialQuery || samplePrompts[activePromptIndex] },
        })
      );
    }
  };

  return (
    <div className="mt-6 mb-2 max-w-2xl">
      <div
        onClick={() => openAssistant()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') openAssistant();
        }}
        className="flex items-center justify-between gap-3 p-2.5 sm:p-3 bg-white rounded-xl border border-stone-300 hover:border-[#003333] shadow-sm transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0 pl-1">
          <div className="w-9 h-9 rounded-lg bg-[#f4f1ea] border border-stone-200 flex items-center justify-center text-[#003333] flex-shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold tracking-wider uppercase text-[#027c68]">
              Convention Help Desk
            </div>
            <div className="text-xs sm:text-sm text-stone-600 truncate font-medium mt-0.5">
              &ldquo;{mounted ? samplePrompts[activePromptIndex] : samplePrompts[0]}&rdquo;
            </div>
          </div>
        </div>

        <button
          type="button"
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003333] hover:bg-[#027c68] text-white text-xs font-semibold transition-colors flex-shrink-0"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Ask Desk</span>
          <ArrowRight className="w-3.5 h-3.5 sm:hidden" />
        </button>
      </div>
    </div>
  );
}
