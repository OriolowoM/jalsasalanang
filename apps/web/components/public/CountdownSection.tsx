'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import AddToCalendarButton from './AddToCalendarButton';

export default function CountdownSection() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const targetDate = new Date('2026-12-18T09:00:00+01:00').getTime();

    const calculate = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-12 sm:py-20 bg-[#003333] relative overflow-hidden">
      {/* Background emblem watermark */}
      <div className="absolute -right-16 -bottom-16 w-[380px] h-[380px] opacity-[0.04] pointer-events-none">
        <Image src="/images/jalsa-emblem.png" alt="" fill className="object-contain" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* ── Left: Edition Details (7 cols) ── */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="bg-white px-3 py-1 rounded-lg inline-flex items-center">
                <div className="relative h-7 sm:h-8 w-32 sm:w-40">
                  <Image
                    src="/images/jalsa72-logo.jpg"
                    alt="Official 72nd Jalsa Salana Nigeria 2026 Logo"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d4c49a]">
                December 18–20, 2026 · Jamia Ahmadiyya Ilaro
              </span>
            </div>

            <div>
              <h2 className="font-serif font-bold text-3xl sm:text-5xl text-white leading-tight">
                72nd Jalsa Salana Nigeria
              </h2>
            </div>

            {/* Quranic Citation */}
            <div className="p-5 sm:p-6 rounded-lg bg-[#002828] border border-white/10 border-l-4 border-l-[#c5a049]">
              <div className="text-sm sm:text-base text-white/90 italic leading-relaxed font-serif">
                &ldquo;Verily, Allah enjoins justice, and the doing of good to others; and giving like kindred; and forbids indecency, and evil, and rebellion...&rdquo;
              </div>
              <div className="flex flex-wrap items-center justify-between text-xs text-[#dfc792] mt-3 pt-2.5 border-t border-white/10 font-semibold gap-2">
                <span>Holy Qur&apos;an, Surah An-Nahl (16:91)</span>
                <span className="text-[10px] text-white/60 uppercase tracking-wider font-normal">Convention Theme Foundation</span>
              </div>
            </div>

            <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-2xl font-sans">
              Theme: <strong className="text-white">Observing Justice and Human Rights: The foundation for true Global Peace</strong>. Convening delegates, scholars, traditional leaders, and guests under the guidance of Khilafat-e-Ahmadiyya.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-white/80">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#c5a049]" />
                <span>Jamia Ahmadiyya Ilaro, Ogun State</span>
              </span>
              <span className="text-white/30">·</span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#c5a049]" />
                <span>45,000+ Expected Attendees</span>
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href="/registration"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#c5a049] hover:bg-[#b38e47] text-[#002222] font-bold text-xs sm:text-sm transition-colors text-center"
              >
                <span>Register Your Household</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/editions/2026"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm transition-colors border border-white/20 text-center"
              >
                <span>Explore 2026 Hub</span>
              </Link>
              <div className="hidden sm:block">
                <AddToCalendarButton />
              </div>
            </div>
          </div>

          {/* ── Right: Countdown (5 cols) ── */}
          <div className="lg:col-span-5 bg-[#002626] p-6 sm:p-8 rounded-xl border border-white/15">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
              <h3 className="font-display font-bold text-xs tracking-[0.14em] uppercase text-[#dfc792]">
                Opening Session Countdown
              </h3>
              <span className="text-[11px] font-semibold text-white/80">
                Dec 18, 2026
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2.5 text-center">
              {[
                { value: timeLeft.days, label: 'Days' },
                { value: timeLeft.hours, label: 'Hours' },
                { value: timeLeft.minutes, label: 'Mins' },
                { value: timeLeft.seconds, label: 'Secs' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-[#003333] rounded-lg p-3 sm:p-4 border border-white/10"
                >
                  <div className="font-serif font-bold text-2xl sm:text-4xl text-white tabular-nums">
                    {item.value}
                  </div>
                  <div className="text-[10px] font-semibold text-white/60 uppercase tracking-wider mt-1">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
              <span>Live on MTA International</span>
              <span className="text-[11px] font-medium text-[#dfc792]">
                Ilaro, Ogun State
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
