'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  FileText, 
  ArrowRight, 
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
    <section className="bg-[#f6f3eb] text-stone-900 py-10 sm:py-14 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Dateline Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-3 border-b-2 border-[#003333]">
          <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#003333]">
            Official Press Release &amp; Keynote Declaration
          </div>

          <div className="flex items-center space-x-4 text-xs text-stone-600 font-medium">
            <span className="flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#027c68]" />
              <span>Saturday, 5 December 2026</span>
            </span>
            <span className="hidden sm:inline text-stone-300">•</span>
            <span className="hidden sm:flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#027c68]" />
              <span>National HQ, Ojokoro</span>
            </span>
          </div>
        </div>

        {/* Main Content Editorial Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white rounded-xl p-6 sm:p-8 lg:p-10 border border-stone-200 shadow-sm">
          
          {/* Column 1: Respected Amir Sahib's Official Portrait (4 cols) */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="w-48 h-60 sm:w-56 sm:h-72 rounded-lg overflow-hidden border border-stone-300 shadow-sm relative bg-stone-100">
              <Image
                src="/images/amir-sahib-official.jpg"
                alt="Alhaji Alatoye Folorunso Azeez Sahib - Amir Ahmadiyya Muslim Jama'at of Nigeria"
                fill
                sizes="(max-width: 640px) 192px, 224px"
                priority
                className="object-cover object-top"
              />
            </div>

            <div className="mt-4">
              <h3 className="text-base font-serif font-bold text-[#003333]">
                Alhaji Alatoye Folorunso Azeez Sahib
              </h3>
              <p className="text-xs text-[#9a7830] font-semibold uppercase tracking-wider mt-0.5">
                Amir · Ahmadiyya Muslim Jama&apos;at of Nigeria
              </p>
              <p className="text-xs text-stone-600 mt-1.5 max-w-xs leading-relaxed">
                Addressing members of the press at the Ojokoro National Headquarters ahead of the 72nd convention.
              </p>
            </div>
          </div>

          {/* Column 2: Press Release & Speech Highlights (8 cols) */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
            
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#027c68] uppercase tracking-wider mb-2">
                <span>72nd Jalsa Salana (Annual Convention)</span>
                <span className="text-stone-300">·</span>
                <span className="text-stone-700">18 – 20 December 2026</span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-serif font-bold text-[#0c2320] leading-tight">
                &ldquo;Observing Justice and Human Rights: The Foundation for True Global Peace&rdquo;
              </h2>

              <p className="mt-3 text-sm sm:text-base text-stone-700 leading-relaxed font-sans">
                The Ahmadiyya Muslim Community in Nigeria has announced its 72nd Jalsa Salana, holding at the Conference Ground, Jamia Ahmadiyya, Ilaro, Ogun State. Addressing the press, Respected Amir Sahib reaffirmed that lasting global peace cannot be achieved without universal justice, human dignity, and protection of every individual&apos;s fundamental rights.
              </p>
            </div>

            {/* Clean Editorial Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs pt-1">
              <div className="flex items-start space-x-2.5 p-3.5 rounded-lg bg-[#faf9f5] border border-stone-200">
                <Scale className="w-4 h-4 text-[#003333] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-900 block">Universal Justice &amp; Human Dignity</strong>
                  <span className="text-stone-600">Reconciliation, diplomacy, and guidance from Surah An-Nahl &amp; Al-Ma&apos;idah.</span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3.5 rounded-lg bg-[#faf9f5] border border-stone-200">
                <Building className="w-4 h-4 text-[#003333] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-900 block">Minaret University, Ikirun (MUI)</strong>
                  <span className="text-stone-600">Commencement of full operations and open admissions across faculties.</span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3.5 rounded-lg bg-[#faf9f5] border border-stone-200">
                <Award className="w-4 h-4 text-[#003333] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-900 block">Academic Merit Awards &amp; Expo</strong>
                  <span className="text-stone-600">Honouring outstanding scholars and community initiatives.</span>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 p-3.5 rounded-lg bg-[#faf9f5] border border-stone-200">
                <BookOpen className="w-4 h-4 text-[#003333] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-stone-900 block">Worldwide Message from Huzur (aba)</strong>
                  <span className="text-stone-600">Special message from the Worldwide Head of the Ahmadiyya Community.</span>
                </div>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center gap-3">
              <Link
                href="/press-release"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-[#003333] hover:bg-[#027c68] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Read Official Press Release</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <Link
                href="/speeches/press-conference-72nd-jalsa-salana-2026"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-white hover:bg-stone-50 border border-stone-300 text-[#003333] text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Read Respected Amir Sahib&apos;s Full Speech</span>
                <ArrowRight className="w-4 h-4 text-[#027c68]" />
              </Link>

              <a
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-lg border border-emerald-700/30 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-semibold transition-colors ml-auto"
                title="Share Press Release on WhatsApp"
              >
                <Share2 className="w-4 h-4 text-emerald-700" />
                <span className="hidden sm:inline">Share WhatsApp</span>
              </a>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
