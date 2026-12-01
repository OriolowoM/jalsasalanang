'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  FileText, 
  ArrowRight, 
  Sparkles, 
  Calendar, 
  MapPin, 
  Scale, 
  Building, 
  Share2, 
  BookOpen,
  Award
} from 'lucide-react';

export default function PressReleaseSpotlight() {
  const shareText = encodeURIComponent(
    `*PRESS RELEASE & AMIR'S ADDRESS: 72ND JALSA SALANA NIGERIA 2026*\n\n` +
    `Theme: "Observing Justice and Human Rights: The Foundation for True Global Peace"\n` +
    `Speaker: Alhaji Alatoye Folorunso Azeez Sahib (Amir AMJN)\n` +
    `Dates: 18 - 20 December 2026 • Ilaro, Ogun State\n\n` +
    `Read full details:\nhttps://jalsasalana.ng/press-release`
  );

  return (
    <section className="relative bg-[#002424] text-white py-10 sm:py-14 overflow-hidden border-b-2 border-[#c5a049]/30">
      {/* Background Decorative Accents */}
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-[#c5a049]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Header Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#c5a049]/20 border border-[#c5a049]/40 text-[#c5a049] text-xs font-black tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Official Press Release & Keynote Declaration</span>
          </div>

          <div className="flex items-center space-x-4 text-xs text-emerald-200/80 font-medium">
            <span className="flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#c5a049]" />
              <span>Saturday, 5 December 2026</span>
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#c5a049]" />
              <span>National HQ, Ojokoro</span>
            </span>
          </div>
        </div>

        {/* Main Content Card Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#002c2c]/80 rounded-2xl p-6 sm:p-8 lg:p-10 border border-[#c5a049]/25 shadow-2xl backdrop-blur-sm">
          
          {/* Column 1: Respected Amir Sahib's Official Portrait (4 cols) */}
          <div className="lg:col-span-4 flex flex-col items-center text-center">
            <div className="relative group">
              <div className="w-48 h-60 sm:w-56 sm:h-72 rounded-2xl overflow-hidden border-4 border-[#c5a049] shadow-2xl relative bg-[#001f1f]">
                <Image
                  src="/images/amir-sahib-official.jpg"
                  alt="Alhaji Alatoye Folorunso Azeez Sahib - Amir Ahmadiyya Muslim Jama'at of Nigeria"
                  fill
                  sizes="(max-width: 640px) 192px, 224px"
                  priority
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Verified Ribbon */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#c5a049] to-[#d4af37] text-[#002424] text-[11px] font-black uppercase tracking-wider px-4 py-1 rounded-full shadow-lg whitespace-nowrap">
                Amir • National President
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-serif font-bold text-white tracking-tight">
                Alhaji Alatoye Folorunso Azeez Sahib
              </h3>
              <p className="text-xs text-[#c5a049] font-medium uppercase tracking-wider mt-0.5">
                Ahmadiyya Muslim Jama'at of Nigeria
              </p>
              <p className="text-xs text-white/60 mt-1 max-w-xs">
                Addressing national and international media at the Ojokoro Headquarters pre-Jalsa press conference.
              </p>
            </div>
          </div>

          {/* Column 2: Press Release & Speech Highlights (8 cols) */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
            
            <div>
              <div className="flex items-center space-x-2 text-xs font-bold text-emerald-300 uppercase tracking-widest mb-2">
                <span>72nd Jalsa Salana (Annual Convention) 2026</span>
                <span>•</span>
                <span className="text-[#c5a049]">18 – 20 December 2026</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black text-white leading-tight">
                “Observing Justice and Human Rights: The Foundation for True Global Peace”
              </h2>

              <p className="mt-4 text-sm sm:text-base text-emerald-100/90 leading-relaxed font-sans">
                The Ahmadiyya Muslim Community in Nigeria has officially announced its 72nd Jalsa Salana, holding at the Conference Ground, Jamia Ahmadiyya, Ilaro, Ogun State. Addressing the press, National Amir Alhaji Alatoye Folorunso Azeez reaffirmed that genuine, lasting global peace cannot be achieved without universal justice, respect for human dignity, and the protection of every individual's fundamental rights.
              </p>
            </div>

            {/* Feature Highlights Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                <Scale className="w-4 h-4 text-[#c5a049] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Universal Justice & Human Dignity</strong>
                  <span className="text-white/70">Reconciliation, diplomacy, and the divine commands of Surah An-Nahl & Al-Ma'idah.</span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                <Building className="w-4 h-4 text-[#c5a049] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Minaret University, Ikirun (MUI)</strong>
                  <span className="text-white/70">Commencement of full academic operations and open admissions across multiple faculties.</span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                <Award className="w-4 h-4 text-[#c5a049] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Academic Merit Awards & Expo</strong>
                  <span className="text-white/70">Honouring outstanding scholars and showcasing national socio-economic initiatives.</span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                <BookOpen className="w-4 h-4 text-[#c5a049] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block">Worldwide Message from Huzur (aba)</strong>
                  <span className="text-white/70">Special fraternal message from the Worldwide Head of the Ahmadiyya Muslim Community.</span>
                </div>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
              <Link
                href="/press-release"
                className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#c5a049] to-[#d4af37] hover:from-[#d4af37] hover:to-[#e5c058] text-[#002424] text-xs sm:text-sm font-black shadow-lg hover:shadow-xl transition-all active:scale-95"
              >
                <FileText className="w-4 h-4" />
                <span>Read Official Press Release</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <Link
                href="/speeches/press-conference-72nd-jalsa-salana-2026"
                className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-[#c5a049]/40 text-white text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                <span>Read Respected Amir Sahib's Full Speech</span>
                <ArrowRight className="w-4 h-4 text-[#c5a049]" />
              </Link>

              <a
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 ml-auto"
                title="Share Press Release on WhatsApp"
              >
                <Share2 className="w-4 h-4" />
                <span className="hidden sm:inline">Share WhatsApp</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
