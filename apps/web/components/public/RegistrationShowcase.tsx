'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Smartphone,
  Users,
  QrCode,
  Bus,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  Maximize2,
  X,
  Download,
} from 'lucide-react';

const HIGHLIGHT_POINTS = [
  {
    code: '01',
    icon: Smartphone,
    title: 'Digital Delegate Tag',
    desc: 'Download your badge directly to your phone with offline access—no paper slips needed.',
  },
  {
    code: '02',
    icon: Users,
    title: 'Whole Family Registration',
    desc: 'Register spouse, children, and elderly relatives together in one household submission.',
  },
  {
    code: '03',
    icon: QrCode,
    title: 'Quick Arrival Check-In',
    desc: 'Scan gate QR posters on arrival at Jamia Ilaro to verify attendance smoothly.',
  },
  {
    code: '04',
    icon: Bus,
    title: 'Circuit Bus Convoys',
    desc: 'Circuit coordinators can register chartered buses and check in entire delegations at once.',
  },
];

const SINGLE_FEATURED_FLYER = {
  title: 'Official 72nd Jalsa Salana Registration Poster',
  desc: 'Observing Justice and Human Rights: The foundation for true Global Peace — Official publicity design for the 72nd Annual Convention.',
  flyerFeed: '/images/registration/jalsa2026-flyer-01-the-arch_feed.webp',
  flyerStatus: '/images/registration/jalsa2026-flyer-01-the-arch_status.webp',
};

export default function RegistrationShowcase() {
  const portalUrl = 'https://jalsa.ahmadiyyanigeria.net/';
  const [selectedFlyer, setSelectedFlyer] = useState<any | null>(null);
  const [modalFormat, setModalFormat] = useState<'feed' | 'status'>('feed');

  return (
    <section className="py-16 sm:py-24 bg-white text-stone-900 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 2-Column Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-14">
          {/* Left Column (7 cols): Information & Steps */}
          <div className="lg:col-span-7">
            <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#027c68] mb-2">
              Delegate Registration Portal
            </div>

            <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#0c2320] leading-tight">
              Register for Jalsa Salana Nigeria 2026
            </h2>

            <p className="text-base text-stone-600 mt-3 max-w-2xl leading-relaxed">
              Prepare for your journey to Jamia Ahmadiyya Ilaro by registering your household in advance for tag verification, accommodation planning, and meal access.
            </p>

            {/* Core Benefits 2x2 Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 mb-8">
              {HIGHLIGHT_POINTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="bg-[#faf9f5] rounded-xl border border-stone-200 p-4"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-[#003333] text-white flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-[#9a7830] uppercase tracking-wider block">
                          Step {item.code}
                        </span>
                        <h3 className="font-display font-bold text-sm text-stone-900 leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed font-sans">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#003333] hover:bg-[#027c68] text-white font-semibold text-xs sm:text-sm transition-colors"
              >
                <span>Register on Portal Now</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <Link
                href="/registration"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-stone-50 text-[#003333] font-semibold text-xs sm:text-sm transition-colors border border-stone-300"
              >
                <span>Full Registration Guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column (5 cols): Featured Flyer */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm sm:max-w-md bg-[#faf9f5] rounded-xl border border-stone-200 p-5 shadow-sm group">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-200">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#003333]">
                  Official Convention Poster
                </span>
                <span className="text-[11px] font-medium text-stone-500">
                  72nd Jalsa
                </span>
              </div>

              {/* The Single Flyer Artwork */}
              <div
                onClick={() => {
                  setSelectedFlyer(SINGLE_FEATURED_FLYER);
                  setModalFormat('feed');
                }}
                className="relative aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 cursor-pointer border border-stone-200"
              >
                <Image
                  src={SINGLE_FEATURED_FLYER.flyerFeed}
                  alt={SINGLE_FEATURED_FLYER.title}
                  fill
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  priority
                />

                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-xs font-semibold text-white">
                  <Maximize2 className="w-4 h-4" />
                  <span>Click to Enlarge</span>
                </div>
              </div>

              <div className="pt-3 mt-3 flex items-center justify-between text-xs">
                <span className="text-stone-500 font-sans">
                  Tap artwork to view &amp; download
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFlyer(SINGLE_FEATURED_FLYER);
                    setModalFormat('feed');
                  }}
                  className="text-[#027c68] hover:underline font-semibold text-xs flex items-center gap-1"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>View Fullsize</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Key Details Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 text-center">
          <div className="bg-[#faf9f5] border border-stone-200 rounded-lg p-4">
            <span className="text-[#003333] font-display font-bold text-xs uppercase tracking-wider block">Free Entry</span>
            <span className="text-xs text-stone-600 mt-0.5 block">No registration fee</span>
          </div>
          <div className="bg-[#faf9f5] border border-stone-200 rounded-lg p-4">
            <span className="text-[#003333] font-display font-bold text-xs uppercase tracking-wider block">Communal Meals</span>
            <span className="text-xs text-stone-600 mt-0.5 block">Breakfast, lunch &amp; dinner</span>
          </div>
          <div className="bg-[#faf9f5] border border-stone-200 rounded-lg p-4">
            <span className="text-[#003333] font-display font-bold text-xs uppercase tracking-wider block">Marquee Lodging</span>
            <span className="text-xs text-stone-600 mt-0.5 block">Designated auxiliary sectors</span>
          </div>
          <div className="bg-[#faf9f5] border border-stone-200 rounded-lg p-4">
            <span className="text-[#003333] font-display font-bold text-xs uppercase tracking-wider block">Digital Pass</span>
            <span className="text-xs text-stone-600 mt-0.5 block">Offline Apple &amp; Google pass</span>
          </div>
        </div>

        {/* Bottom Banner with Verification Callout */}
        <div className="bg-[#f6f3eb] rounded-xl border border-stone-200 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#003333] text-white flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-stone-900">
                Official Convention Registration Link
              </h4>
              <p className="text-xs text-stone-600 mt-0.5">
                Complete your registration directly via{' '}
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#027c68] font-semibold hover:underline"
                >
                  jalsa.ahmadiyyanigeria.net
                </a>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <Link
              href="/registration#faqs"
              className="text-xs text-stone-700 hover:text-[#003333] underline font-medium whitespace-nowrap"
            >
              Registration FAQs
            </Link>
            <span className="text-stone-300">•</span>
            <Link
              href="/registration#steps"
              className="text-xs text-stone-700 hover:text-[#003333] underline font-medium whitespace-nowrap"
            >
              How to Register
            </Link>
            <a
              href={portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto md:ml-2 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal text-white font-bold text-xs uppercase tracking-wider hover:bg-teal-500 transition-all shadow-glow-teal"
            >
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* High-Resolution Flyer Lightbox Modal */}
      {selectedFlyer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative max-w-lg w-full bg-forest-950 border border-teal/30 rounded-3xl p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div>
                <span className="text-[10px] font-mono font-bold text-lime uppercase tracking-wider">
                  OFFICIAL ARTWORK
                </span>
                <h3 className="font-display font-bold text-lg text-white">
                  {selectedFlyer.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFlyer(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Format Selector Toggle */}
            <div className="flex items-center justify-center gap-2 mb-4 bg-forest-900/60 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setModalFormat('feed')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  modalFormat === 'feed' ? 'bg-teal text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Square / Feed (4:5)
              </button>
              <button
                type="button"
                onClick={() => setModalFormat('status')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  modalFormat === 'status' ? 'bg-teal text-white shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Story / WhatsApp Status (9:16)
              </button>
            </div>

            {/* Flyer Image Container */}
            <div
              className={`relative mx-auto rounded-xl overflow-hidden bg-black shadow-2xl ring-1 ring-white/10 ${
                modalFormat === 'feed' ? 'aspect-[4/5] max-h-[380px]' : 'aspect-[9/16] max-h-[440px]'
              }`}
            >
              <Image
                src={modalFormat === 'feed' ? selectedFlyer.flyerFeed : selectedFlyer.flyerStatus}
                alt={selectedFlyer.title}
                fill
                className="object-contain"
              />
            </div>

            <p className="text-xs text-white/70 mt-4 leading-relaxed text-center font-sans">
              {selectedFlyer.desc}
            </p>

            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <a
                href={modalFormat === 'feed' ? selectedFlyer.flyerFeed : selectedFlyer.flyerStatus}
                download
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-lime" />
                <span>Save Artwork</span>
              </a>
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal text-white font-bold text-xs uppercase tracking-wider hover:bg-teal-500 transition-all shadow-glow-teal"
              >
                <span>Register on Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
