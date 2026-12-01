import React from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Home as HomeIcon, 
  Truck, 
  Shield, 
  PhoneCall, 
  ArrowRight, 
  Calendar 
} from 'lucide-react';

export default function EventAttendeeHub() {
  const hubs = [
    {
      title: 'Programme of Events',
      subtitle: 'Daily Convention Timetable',
      desc: 'Complete schedule of opening sessions, keynote addresses, parallel symposiums, sports, and concluding prayers.',
      link: '/programme-of-events-jalsa-salana-nigeria-2026',
      icon: FileText,
      badge: 'Official Schedule',
      badgeColor: 'bg-teal-50 text-teal border-teal-200',
      actionText: 'View Session Schedule',
    },
    {
      title: 'Accommodation Guide',
      subtitle: 'Lodging & Delegate Tents',
      desc: 'Arrangements for national delegates, international guests, families, ladies marquee, and sanitised dormitory facilities.',
      link: '/accommodation',
      icon: HomeIcon,
      badge: 'Logistics',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
      actionText: 'Explore Accommodation',
    },
    {
      title: 'Transportation & Routes',
      subtitle: 'Convoy Schedules & Travel',
      desc: 'Designated convoy routes from Lagos, Ibadan, Abeokuta, and northern hubs directly to Jamia Ahmadiyya Ilaro.',
      link: '/transportation',
      icon: Truck,
      badge: 'Travel Directions',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      actionText: 'Check Route Maps',
    },
    {
      title: 'Security & Protocol',
      subtitle: 'Safety, Tags & Entry Rules',
      desc: 'Security checks, photo ID tag requirements, parking arrangements, and health post locations for all convention attendees.',
      link: '/security',
      icon: Shield,
      badge: 'Safety Guidelines',
      badgeColor: 'bg-teal-50 text-teal-800 border-teal-200',
      actionText: 'Review Guidelines',
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-[#faf9f5] border-b border-stone-200 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-stone-200 gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#027c68] mb-2">
              Attendee Services &amp; Logistics
            </div>
            <h2 className="font-serif font-bold text-3xl sm:text-4xl text-[#0c2320] leading-tight">
              Essential Convention Logistics
            </h2>
            <p className="text-sm sm:text-base text-stone-600 mt-2">
              Official information, guidelines, and facilities for all delegates attending the Annual Convention of Ahmadiyya Muslim Jama&apos;at Nigeria.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <Link
              href="/registration"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#003333] hover:bg-[#027c68] text-white font-semibold text-xs transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Register for 2026</span>
            </Link>
            <Link
              href="/info-emergency"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-red-300 hover:bg-red-100 bg-red-50 text-red-800 font-semibold text-xs transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Emergencies Desk</span>
            </Link>
          </div>
        </div>

        {/* 4-Card Logistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {hubs.map((hub) => {
            const Icon = hub.icon;
            return (
              <div 
                key={hub.title}
                className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm hover:border-[#027c68]/50 transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-[#f4f1ea] text-[#003333] flex items-center justify-center border border-stone-200">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded border ${hub.badgeColor}`}>
                      {hub.badge}
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-lg text-stone-900 group-hover:text-[#027c68] transition-colors mb-1">
                    {hub.title}
                  </h3>
                  <div className="text-xs font-semibold text-[#027c68] mb-2">
                    {hub.subtitle}
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed font-sans">
                    {hub.desc}
                  </p>
                </div>

                <div className="pt-5 mt-5 border-t border-stone-200">
                  <Link
                    href={hub.link}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#003333] group-hover:text-[#027c68] transition-colors"
                  >
                    <span>{hub.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Delegate Action Banner */}
        <div className="mt-12 p-6 sm:p-8 rounded-xl bg-[#003333] text-white border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 text-[#dfc792]">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-lg text-white">
                Preparing for the 72nd Jalsa Salana Nigeria 2026
              </h4>
              <p className="text-xs sm:text-sm text-white/75 mt-1 max-w-xl">
                Review delegate arrival advisories, security guidelines, and register early for guaranteed lodging.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0 w-full sm:w-auto">
            <Link
              href="/registration"
              className="w-full sm:w-auto text-center px-5 py-3 rounded-lg bg-[#c5a049] hover:bg-[#b38e47] text-[#002222] font-bold text-xs transition-colors"
            >
              Register for Jalsa 2026 &rarr;
            </Link>
            <Link
              href="/programme-of-events-jalsa-salana-nigeria-2026"
              className="w-full sm:w-auto text-center px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-colors border border-white/20"
            >
              Session Timetable
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
