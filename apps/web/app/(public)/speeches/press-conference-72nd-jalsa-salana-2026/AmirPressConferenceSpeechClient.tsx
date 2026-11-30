'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Calendar, 
  MapPin, 
  Share2, 
  Printer, 
  Copy, 
  Check, 
  ChevronRight, 
  BookOpen, 
  Sparkles, 
  Quote, 
  ArrowLeft, 
  ArrowRight, 
  Building, 
  Scale, 
  HeartHandshake, 
  Globe2, 
  School,
  Type
} from 'lucide-react';

export default function AmirPressConferenceSpeechClient() {
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');

  const handleCopy = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const shareUrl = typeof window !== 'undefined' 
    ? window.location.href 
    : 'https://jalsasalana.ng/speeches/press-conference-72nd-jalsa-salana-2026';

  const whatsappShareText = encodeURIComponent(
    `*PRESS CONFERENCE ADDRESS BY AMIR SAHIB: 72ND JALSA SALANA NIGERIA 2026*\n\n` +
    `Speaker: Alhaji Alatoye Folorunso Azeez Sahib, Amir, Ahmadiyya Muslim Jama'at of Nigeria\n` +
    `Theme: "Observing Justice and Human Rights: The Foundation for True Global Peace"\n` +
    `Venue: National Headquarters, Ojokoro, Lagos State\n\n` +
    `Read the full historic transcript here:\n${shareUrl}`
  );

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'large':
        return 'text-lg sm:text-xl leading-relaxed';
      case 'xlarge':
        return 'text-xl sm:text-2xl leading-loose';
      default:
        return 'text-base sm:text-lg leading-relaxed';
    }
  };

  return (
    <div className="bg-[#fcfbf7] text-[#1c2d27] min-h-screen py-8 sm:py-12 print:py-0 print:bg-white">
      {/* Top Navigation & Breadcrumbs */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-8 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#003333]/10 pb-4">
          <nav className="text-xs font-semibold uppercase tracking-wider text-[#003333]/60 flex items-center space-x-1.5 sm:space-x-2">
            <Link href="/" className="hover:text-[#003333] transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#003333]/40" />
            <Link href="/speeches" className="hover:text-[#003333] transition-colors">Speeches & Transcripts</Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#003333]/40" />
            <span className="text-[#003333] font-bold truncate max-w-[200px] sm:max-w-none">
              72nd Jalsa Press Conference
            </span>
          </nav>

          <div className="flex items-center space-x-2">
            {/* Font size control */}
            <div className="hidden sm:inline-flex items-center space-x-1 border border-[#003333]/20 rounded-lg p-1 bg-white text-xs">
              <Type className="w-3.5 h-3.5 text-[#003333]/50 ml-1" />
              <button
                onClick={() => setFontSize('normal')}
                className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${
                  fontSize === 'normal' ? 'bg-[#003333] text-white' : 'text-[#003333] hover:bg-[#003333]/10'
                }`}
                title="Normal font size"
              >
                A
              </button>
              <button
                onClick={() => setFontSize('large')}
                className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${
                  fontSize === 'large' ? 'bg-[#003333] text-white' : 'text-[#003333] hover:bg-[#003333]/10'
                }`}
                title="Large font size"
              >
                A+
              </button>
              <button
                onClick={() => setFontSize('xlarge')}
                className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${
                  fontSize === 'xlarge' ? 'bg-[#003333] text-white' : 'text-[#003333] hover:bg-[#003333]/10'
                }`}
                title="Extra large font size"
              >
                A++
              </button>
            </div>

            <button
              onClick={handleCopy}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#003333]/20 bg-white hover:bg-[#003333]/5 text-xs font-medium text-[#003333] transition-colors shadow-sm"
              title="Copy Link"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied' : 'Share Link'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#003333]/20 bg-white hover:bg-[#003333]/5 text-xs font-medium text-[#003333] transition-colors shadow-sm"
              title="Print Speech"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <a
              href={`https://wa.me/?text=${whatsappShareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold shadow-sm transition-transform active:scale-95"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Content Article */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl shadow-xl border border-[#003333]/10 overflow-hidden print:shadow-none print:border-none">
          
          {/* Hero Header with Official Portrait of Amir Sahib */}
          <div className="bg-[#003333] text-white p-6 sm:p-10 relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-72 h-72 bg-[#c5a049]/15 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
              
              {/* Amir Sahib Official Portrait */}
              <div className="flex-shrink-0 relative">
                <div className="w-36 h-48 sm:w-44 sm:h-56 rounded-xl overflow-hidden border-4 border-[#c5a049] shadow-2xl relative bg-[#002222]">
                  <Image
                    src="/images/amir-sahib-official.jpg"
                    alt="Alhaji Alatoye Folorunso Azeez Sahib"
                    fill
                    priority
                    className="object-cover object-top"
                  />
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#c5a049] text-[#003333] text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md whitespace-nowrap">
                  Amir • National President
                </div>
              </div>

              {/* Title & Metadata */}
              <div className="flex-grow text-center md:text-left mt-2 md:mt-0">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#c5a049]/20 border border-[#c5a049]/40 text-[#c5a049] text-xs font-bold tracking-widest uppercase mb-3">
                  <Sparkles className="w-3 h-3" />
                  <span>Official Press Conference Address</span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black text-[#faf8f5] leading-tight">
                  Observing Justice and Human Rights: The Foundation for True Global Peace
                </h1>

                <p className="mt-2 text-base sm:text-lg font-serif italic text-emerald-200">
                  Address by Alhaji Alatoye Folorunso Azeez Sahib, Amir (National Head), Ahmadiyya Muslim Jama'at of Nigeria
                </p>

                {/* Badges / Key Details */}
                <div className="mt-5 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-white/90">
                  <div className="flex items-center justify-center md:justify-start space-x-2">
                    <Calendar className="w-4 h-4 text-[#c5a049]" />
                    <span><strong>Delivered:</strong> Saturday, 5 December 2026</span>
                  </div>
                  <div className="flex items-center justify-center md:justify-start space-x-2">
                    <MapPin className="w-4 h-4 text-[#c5a049]" />
                    <span><strong>Venue:</strong> AMJN National HQ, Ojokoro, Lagos State</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <Link
                    href="/press-release"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-emerald-100 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#c5a049]" />
                    <span>View Official Press Release</span>
                  </Link>

                  <Link
                    href="/programme-of-events-jalsa-salana-nigeria-2026"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-emerald-100 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#c5a049]" />
                    <span>72nd Jalsa Programme of Events</span>
                  </Link>
                </div>

              </div>

            </div>
          </div>

          {/* Verbatim Speech Body */}
          <div className={`p-6 sm:p-12 space-y-8 font-serif text-[#1c2d27]/90 ${getFontSizeClass()}`}>
            
            {/* Salutation */}
            <div className="space-y-4 border-b border-[#003333]/10 pb-6">
              <p className="font-bold text-[#003333] text-lg sm:text-xl font-sans">
                Distinguished members of the press, representatives of media organisations, invited guests, ladies and gentlemen.
              </p>
              
              <div className="p-4 rounded-xl bg-[#003333]/5 border-l-4 border-[#c5a049] italic">
                <p className="font-serif text-xl sm:text-2xl text-[#003333] font-bold">
                  Assalam Alaykum Warahmatullah Wabarakatuh.
                </p>
                <p className="text-xs font-sans text-[#1c2d27]/70 mt-1 not-italic">
                  (May the peace, mercy, and blessings of Allah be upon you all.)
                </p>
              </div>

              <p>
                I warmly welcome you to the National Headquarters of the Ahmadiyya Muslim Jama'at of Nigeria and sincerely appreciate your presence. We recognise the important role of the media in informing society, promoting accountability and facilitating constructive public engagement. We value your partnership and appreciate your commitment to bringing issues of public importance to the attention of Nigerians.
              </p>

              <p>
                We are gathered today as we prepare for the <strong>72nd Jalsa Salana (Annual Convention)</strong> of the Ahmadiyya Muslim Jama'at of Nigeria, scheduled to hold from <strong>Friday, 18 December, to Sunday, 20 December 2026</strong>, at the Conference Ground, Jamia Ahmadiyya, Ilaro, Ogun State.
              </p>

              <p>
                This year's convention is guided by the theme: <strong>"Observing Justice and Human Rights: The Foundation for True Global Peace."</strong>
              </p>

              <p>
                Our choice of this theme is deliberate. We live in a world that speaks frequently about peace but continues to experience wars, oppression, discrimination, religious intolerance and widespread human rights violations. Despite international agreements and repeated diplomatic commitments, innocent people continue to suffer from conflicts and injustice.
              </p>

              <p className="font-semibold text-[#003333] bg-[#c5a049]/10 p-4 rounded-xl border border-[#c5a049]/30">
                Our position is simple: there can be no genuine or sustainable peace without justice, and no meaningful respect for human rights where human dignity is treated as negotiable.
              </p>
            </div>

            {/* SECTION 1: Justice: The Foundation of Peace */}
            <section className="space-y-5 pt-2">
              <div className="flex items-center space-x-3 text-[#003333]">
                <Scale className="w-6 h-6 text-[#c5a049] flex-shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  Justice: The Foundation of Peace
                </h2>
              </div>

              <p>
                The Holy Qur'an provides a comprehensive framework for establishing a just and harmonious society. In Chapter 16, verse 91, Allah Almighty declares:
              </p>

              {/* Quran 16:91 Box */}
              <div className="my-6 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#003333]/5 to-[#c5a049]/10 border border-[#003333]/15 shadow-sm font-sans">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#003333]/10">
                  <span className="px-3 py-1 rounded-full bg-[#003333] text-white text-xs font-bold uppercase tracking-wider">
                    Holy Qur'an • Surah An-Nahl (16:91)
                  </span>
                  <Quote className="w-5 h-5 text-[#c5a049]" />
                </div>
                
                {/* Arabic Script */}
                <p className="text-xl sm:text-2xl text-right font-serif leading-loose text-[#003333] mb-4 dir-rtl" dir="rtl">
                  إِنَّ اللَّهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ وَإِيتَاءِ ذِي الْقُرْبَىٰ وَيَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ وَالْبَغْيِ ۚ يَعِظُكُمْ لَعَلَّكُمْ تَذَكَّرُونَ
                </p>

                {/* English Translation */}
                <blockquote className="font-serif italic text-base sm:text-lg text-[#1c2d27] border-l-4 border-[#c5a049] pl-4">
                  "Verily, Allah enjoins justice, and the doing of good to others; and giving like kindred; and forbids indecency, and manifest evil, and wrongful transgression. He admonished you that you may take heed."
                </blockquote>
              </div>

              <p>
                This verse establishes justice as a divine command and connects it with kindness, compassion and responsibility towards others. For Muslims, justice is not something to practise only when it favours us. It is an obligation towards everyone, irrespective of religion, ethnicity, nationality or political affiliation.
              </p>

              <p>
                The Holy Qur'an further emphasizes this principle in Chapter 5, verse 9:
              </p>

              {/* Quran 5:9 Box */}
              <div className="my-6 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#003333]/5 to-[#c5a049]/10 border border-[#003333]/15 shadow-sm font-sans">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#003333]/10">
                  <span className="px-3 py-1 rounded-full bg-[#003333] text-white text-xs font-bold uppercase tracking-wider">
                    Holy Qur'an • Surah Al-Ma'idah (5:9)
                  </span>
                  <Quote className="w-5 h-5 text-[#c5a049]" />
                </div>
                
                {/* Arabic Script */}
                <p className="text-xl sm:text-2xl text-right font-serif leading-loose text-[#003333] mb-4 dir-rtl" dir="rtl">
                  يَا أَيُّهَا الَّذِينَ آمَنُوا كُونُوا قَوَّامِينَ لِلَّهِ شُهَدَاءَ بِالْقِسْطِ ۖ وَلَا يَجْرِمَنَّكُمْ شَنَآنُ قَوْمٍ عَلَىٰ أَلَّا تَعْدِلُوا ۚ اعْدِلُوا هُوَ أَقْرَبُ لِلتَّقْوَىٰ ۖ وَاتَّقُوا اللَّهَ ۚ إِنَّ اللَّهَ خَبِيرٌ بِمَا تَعْمَلُونَ
                </p>

                {/* English Translation */}
                <blockquote className="font-serif italic text-base sm:text-lg text-[#1c2d27] border-l-4 border-[#c5a049] pl-4">
                  "O ye who believe! be steadfast in the cause of Allah, bearing witness in equity; and let not a people's enmity incite you to act otherwise than with justice. Be always just, that is nearer to righteousness. And fear Allah. Surely, Allah is aware of what you do."
                </blockquote>
              </div>

              <p>
                This teaching is particularly relevant in today's world. Political rivalries, religious differences and national interests must never become excuses for denying others their fundamental rights. Justice must be universal, impartial and consistent. A world in which powerful nations demand justice for themselves but disregard the rights of weaker nations cannot achieve lasting peace.
              </p>
            </section>

            {/* SECTION 2: The Global Search for Peace */}
            <section className="space-y-5 pt-6 border-t border-[#003333]/10">
              <div className="flex items-center space-x-3 text-[#003333]">
                <Globe2 className="w-6 h-6 text-[#c5a049] flex-shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  The Global Search for Peace
                </h2>
              </div>

              <p>
                The contemporary international environment presents serious challenges to humanity. From the prolonged suffering of Palestinians to the devastating consequences of armed conflicts elsewhere, millions of people continue to experience displacement, destruction of homes and loss of livelihoods. Civilians, particularly women and children, often bear the heaviest burden of conflicts they did not create.
              </p>

              <p>
                We are equally concerned about the selective application of international law and human rights principles. The protection of civilian lives, respect for national sovereignty and the dignity of peoples should not depend on the political alliances or strategic interests of powerful nations.
              </p>

              <p>
                The Ahmadiyya Muslim Jama'at advocates peaceful resolution of conflicts through dialogue, diplomacy and mutual respect. The Holy Qur'an provides clear guidance in Chapter 8, verse 62:
              </p>

              {/* Quran 8:62 Box */}
              <div className="my-6 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#003333]/5 to-[#c5a049]/10 border border-[#003333]/15 shadow-sm font-sans">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#003333]/10">
                  <span className="px-3 py-1 rounded-full bg-[#003333] text-white text-xs font-bold uppercase tracking-wider">
                    Holy Qur'an • Surah Al-Anfal (8:62)
                  </span>
                  <Quote className="w-5 h-5 text-[#c5a049]" />
                </div>
                
                {/* Arabic Script */}
                <p className="text-xl sm:text-2xl text-right font-serif leading-loose text-[#003333] mb-4 dir-rtl" dir="rtl">
                  وَإِن جَنَحُوا لِلسَّلْمِ فَاجْنَحْ لَهَا وَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّهُ هُوَ السَّمِيعُ الْعَلِيمُ
                </p>

                {/* English Translation */}
                <blockquote className="font-serif italic text-base sm:text-lg text-[#1c2d27] border-l-4 border-[#c5a049] pl-4">
                  "And if they incline towards peace, incline thou also towards it, and put thy trust in Allah. Surely, it is He Who is All-Hearing, All-Knowing."
                </blockquote>
              </div>

              <p>
                This instruction demonstrates Islam's commitment to reconciliation. We therefore urge world leaders to prioritise diplomacy over military escalation, dialogue over hostility and human welfare over narrow political calculations. Lasting security cannot be built on the permanent insecurity of others.
              </p>
            </section>

            {/* SECTION 3: Human Rights, Religious Freedom and Human Dignity */}
            <section className="space-y-5 pt-6 border-t border-[#003333]/10">
              <div className="flex items-center space-x-3 text-[#003333]">
                <HeartHandshake className="w-6 h-6 text-[#c5a049] flex-shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  Human Rights, Religious Freedom and Human Dignity
                </h2>
              </div>

              <p>
                Another important dimension of this year's theme is the protection of human rights and religious freedom.
              </p>

              <p>
                The Holy Qur'an establishes the dignity of humanity in Chapter 17, verse 71:
              </p>

              {/* Quran 17:71 Box */}
              <div className="my-6 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#003333]/5 to-[#c5a049]/10 border border-[#003333]/15 shadow-sm font-sans">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#003333]/10">
                  <span className="px-3 py-1 rounded-full bg-[#003333] text-white text-xs font-bold uppercase tracking-wider">
                    Holy Qur'an • Surah Al-Isra (17:71)
                  </span>
                  <Quote className="w-5 h-5 text-[#c5a049]" />
                </div>
                
                {/* Arabic Script */}
                <p className="text-xl sm:text-2xl text-right font-serif leading-loose text-[#003333] mb-4 dir-rtl" dir="rtl">
                  وَلَقَدْ كَرَّمْنَا بَنِي آدَمَ وَحَمَلْنَاهُمْ فِي الْبَرِّ وَالْبَحْرِ وَرَزَقْنَاهُم مِّنَ الطَّيِّبَاتِ وَفَضَّلْنَاهُمْ عَلَىٰ كَثِيرٍ مِّمَّنْ خَلَقْنَا تَفْضِيلًا
                </p>

                {/* English Translation */}
                <blockquote className="font-serif italic text-base sm:text-lg text-[#1c2d27] border-l-4 border-[#c5a049] pl-4">
                  "Indeed, We have honoured the children of Adam, and carried them by land and sea, and given them of good things and exalted them far above many of those whom We have created."
                </blockquote>
              </div>

              <p>
                The dignity bestowed upon humanity is not restricted to any particular religion, race or nationality. Every individual deserves respect, protection and fair treatment. No one should suffer persecution or discrimination because of their religious beliefs, ethnic identity or peaceful convictions.
              </p>

              <p>
                Religion should be a source of moral guidance, compassion and service to humanity, not an instrument of hatred or division. We believe that people of different faiths can disagree on matters of theology while working together for the common good.
              </p>

              <p>
                The Ahmadiyya Muslim Community understands the importance of these principles, particularly in view of the challenges facing religious minorities in different parts of the world. We maintain that freedom of religion and belief is a fundamental human right that governments must protect.
              </p>

              {/* Motto callout */}
              <div className="my-6 p-6 rounded-xl bg-[#003333] text-white text-center font-sans">
                <p className="text-xs uppercase tracking-widest text-[#c5a049] font-bold mb-1">Our Core Commitment</p>
                <p className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-wide">
                  “Love for All, Hatred for None”
                </p>
                <p className="text-xs sm:text-sm text-emerald-100/80 mt-2 max-w-xl mx-auto">
                  A universal call to demonstrate compassion, tolerance and respect towards all human beings, urging leaders to discourage extremism and foster peaceful coexistence.
                </p>
              </div>

              <p>
                Our enduring motto, <em>Love for All, Hatred for None</em>, captures this commitment. It is a call to demonstrate compassion, tolerance and respect towards all human beings. We encourage religious leaders to use their influence responsibly by discouraging extremism, addressing prejudice and fostering peaceful coexistence.
              </p>
            </section>

            {/* SECTION 4: Nigeria: Building a Just and Peaceful Society */}
            <section className="space-y-5 pt-6 border-t border-[#003333]/10">
              <div className="flex items-center space-x-3 text-[#003333]">
                <Building className="w-6 h-6 text-[#c5a049] flex-shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  Nigeria: Building a Just and Peaceful Society
                </h2>
              </div>

              <p>
                While our theme has global relevance, its message is equally important to Nigeria. Our country continues to face challenges, including insecurity, economic hardship, unemployment, corruption and social inequality. Addressing these problems requires more than government policies; it demands a national commitment to justice, integrity, accountability and responsible citizenship.
              </p>

              <p>
                The Holy Qur'an provides an important principle for responsible governance in Chapter 4, verse 59:
              </p>

              {/* Quran 4:59 Box */}
              <div className="my-6 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#003333]/5 to-[#c5a049]/10 border border-[#003333]/15 shadow-sm font-sans">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#003333]/10">
                  <span className="px-3 py-1 rounded-full bg-[#003333] text-white text-xs font-bold uppercase tracking-wider">
                    Holy Qur'an • Surah An-Nisa (4:59)
                  </span>
                  <Quote className="w-5 h-5 text-[#c5a049]" />
                </div>
                
                {/* Arabic Script */}
                <p className="text-xl sm:text-2xl text-right font-serif leading-loose text-[#003333] mb-4 dir-rtl" dir="rtl">
                  إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا وَإِذَا حَكَمْتُم بَيْنَ النَّاسِ أَن تَحْكُمُوا بِالْعَدْلِ ۚ إِنَّ اللَّهَ نِعِمَّا يَعِظُكُم بِهِ ۗ إِنَّ اللَّهَ كَانَ سَمِيعًا بَصِيرًا
                </p>

                {/* English Translation */}
                <blockquote className="font-serif italic text-base sm:text-lg text-[#1c2d27] border-l-4 border-[#c5a049] pl-4">
                  "Verily, Allah commands you to make over the trusts to those entitled to them, and that, when you judge between men, you judge with justice. And surely excellent is that with which Allah admonishes you! Allah is All-Hearing, All-Seeing."
                </blockquote>
              </div>

              <p>
                This divine instruction establishes that responsibilities must be entrusted to qualified individuals and justice must guide the administration of public affairs. Public office should be regarded as a trust and an opportunity to serve, not a privilege to exploit.
              </p>

              <p>
                We urge governments at all levels to prioritise the protection of lives and property and ensure equal protection under the law for every Nigerian, irrespective of ethnic, religious or political affiliation. Institutions responsible for administering justice must discharge their duties without fear or favour.
              </p>

              <p>
                Citizens also have responsibilities. We cannot build a peaceful nation while celebrating dishonesty, tolerating corruption or encouraging religious and ethnic hostility.
              </p>

              <p>
                Religious leaders, traditional institutions, educational establishments, civil society organisations and the media must all contribute to national cohesion. In particular, we encourage journalists to uphold accuracy, fairness and responsible reporting, especially in an age of misinformation and divisive narratives.
              </p>
            </section>

            {/* SECTION 5: Education and National Development */}
            <section className="space-y-5 pt-6 border-t border-[#003333]/10">
              <div className="flex items-center space-x-3 text-[#003333]">
                <School className="w-6 h-6 text-[#c5a049] flex-shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  Education and National Development: Minaret University, Ikirun
                </h2>
              </div>

              <p>
                Permit me to highlight an important development in the Community's contribution to education in Nigeria.
              </p>

              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#003333] to-[#0a4848] text-white font-sans shadow-md">
                <span className="text-[#c5a049] text-xs font-bold uppercase tracking-widest block mb-2">
                  Institutional Milestone
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2">
                  Minaret University, Ikirun (MUI) Commences Full Operations
                </h3>
                <p className="text-sm text-emerald-100/90 leading-relaxed font-sans mb-3">
                  Minaret University, Ikirun, established by the Ahmadiyya Muslim Community, has commenced full operations and is currently admitting students across various faculties and departments in science, computing, management, and social sciences. This represents an important milestone in our commitment to educational advancement and human capital development.
                </p>
              </div>

              <p>
                The importance Islam attaches to knowledge is reflected in the prayer taught to the Holy Prophet Muhammad (peace and blessings of Allah be upon him). The Holy Qur'an states in Chapter 20, verse 115:
              </p>

              {/* Quran 20:115 Box */}
              <div className="my-6 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#003333]/5 to-[#c5a049]/10 border border-[#003333]/15 shadow-sm font-sans">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#003333]/10">
                  <span className="px-3 py-1 rounded-full bg-[#003333] text-white text-xs font-bold uppercase tracking-wider">
                    Holy Qur'an • Surah Ta-Ha (20:115)
                  </span>
                  <Quote className="w-5 h-5 text-[#c5a049]" />
                </div>
                
                {/* Arabic Script */}
                <p className="text-xl sm:text-2xl text-right font-serif leading-loose text-[#003333] mb-4 dir-rtl" dir="rtl">
                  فَتَعَالَى اللَّهُ الْمَلِكُ الْحَقُّ ۗ وَلَا تَعْجَلْ بِالْقُرْآنِ مِن قَبْلِ أَن يُقْضَىٰ إِلَيْكَ وَحْيُهُ ۖ وَقُل رَّبِّ زِدْنِي عِلْمًا
                </p>

                {/* English Translation */}
                <blockquote className="font-serif italic text-base sm:text-lg text-[#1c2d27] border-l-4 border-[#c5a049] pl-4">
                  "Exalted then is Allah, the True King! And be not impatient for the Qur'an ere its revelation is completed unto thee, but only say, 'O my Lord, increase me in knowledge.'"
                </blockquote>
              </div>

              <p>
                This prayer demonstrates that the pursuit of knowledge is a lifelong responsibility. We believe education, guided by sound moral principles, is a powerful instrument for transforming society and preparing young people for meaningful contributions to national development.
              </p>

              <p>
                Our investment in education reflects our conviction that religious institutions must contribute not only through spiritual guidance but also through practical initiatives that improve human welfare.
              </p>
            </section>

            {/* SECTION 6: The Significance of Jalsa Salana */}
            <section className="space-y-5 pt-6 border-t border-[#003333]/10">
              <div className="flex items-center space-x-3 text-[#003333]">
                <Calendar className="w-6 h-6 text-[#c5a049] flex-shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  The Significance of Jalsa Salana
                </h2>
              </div>

              <p>
                The forthcoming convention provides an opportunity to reflect on these issues through faith, morality and service to humanity.
              </p>

              <p>
                Jalsa Salana was established in 1891 by Hazrat Mirza Ghulam Ahmad (peace be upon him), the Promised Messiah and Founder of the Ahmadiyya Muslim Community. Its objectives include spiritual advancement, religious enlightenment, moral development and the strengthening of brotherhood.
              </p>

              <p>
                It is therefore more than an annual religious gathering. It is an opportunity to inspire individuals to become better Muslims, responsible citizens and useful members of society.
              </p>

              <p>
                The 72nd Jalsa Salana will feature religious lectures, congregational prayers, educational activities and other engagements centred on this year's theme. Friday's opening session will feature the hoisting of the Ahmadiyya and Nigerian national flags, the inaugural address and a message from His Holiness, Hazrat Mirza Masroor Ahmad (may Allah be his Helper), the worldwide Head of the Ahmadiyya Muslim Community.
              </p>

              <p>
                Saturday's programme will include the National Amir's annual progress report, academic merit awards, goodwill messages and exhibitions showcasing the Community's activities and initiatives.
              </p>

              <p>
                The closing session on Sunday will feature a lecture titled "Key to National Growth and Development," to be delivered by the Vice-Chancellor of Minaret University, Ikirun, Professor AbdurRahman Abdullah.
              </p>

              <p>
                We expect government officials, traditional rulers, religious leaders, academics, diplomats, members of the press and other distinguished personalities to join us. We warmly invite Nigerians of all religious and ethnic backgrounds to participate in the convention.
              </p>
            </section>

            {/* SECTION 7: A Call for Collective Responsibility */}
            <section className="space-y-5 pt-6 border-t border-[#003333]/10">
              <div className="flex items-center space-x-3 text-[#003333]">
                <Sparkles className="w-6 h-6 text-[#c5a049] flex-shrink-0" />
                <h2 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
                  A Call for Collective Responsibility
                </h2>
              </div>

              <p className="font-bold text-[#003333]">
                Distinguished members of the press, the theme of our 72nd Jalsa Salana is ultimately a call to collective responsibility.
              </p>

              <p>
                We cannot demand justice from governments while denying it to others. We cannot condemn religious intolerance while promoting prejudice against people of different beliefs. Nor can we advocate international peace while encouraging hostility within our communities.
              </p>

              <p>
                The responsibility begins with each of us. Our homes, workplaces, religious institutions and public offices must reflect fairness, integrity, compassion and respect for human dignity.
              </p>

              <p>
                The world does not lack declarations and resolutions on peace and human rights. What it needs is a genuine commitment to translating these principles into practice.
              </p>

              <p>
                The Ahmadiyya Muslim Jama'at of Nigeria remains committed to promoting peace, advancing education, strengthening moral values and serving humanity. We believe that a peaceful world is possible, but it must be built on justice, mutual respect and the recognition of the inherent dignity of every human being.
              </p>

              <p>
                On behalf of the Community, I warmly invite the government, traditional institutions, religious organisations, members of the diplomatic community, the media and the general public to join us at the 72nd Jalsa Salana, holding from 18 to 20 December 2026 at the Conference Ground, Jamia Ahmadiyya, Ilaro, Ogun State.
              </p>

              {/* Concluding Du'a / Prayer Box */}
              <div className="my-8 p-6 sm:p-8 rounded-2xl bg-[#003333] text-white font-serif text-center shadow-lg">
                <span className="text-[#c5a049] text-xs font-bold uppercase tracking-widest font-sans block mb-2">
                  Concluding Prayer
                </span>
                <p className="text-xl sm:text-2xl font-serif italic text-emerald-100 max-w-2xl mx-auto leading-relaxed">
                  “May Allah Almighty guide humanity towards justice, strengthen the bonds of brotherhood and bless our world with lasting peace.”
                </p>
                <p className="text-base sm:text-lg font-bold text-white mt-4 font-sans">
                  Aameen.
                </p>
              </div>

              <div className="pt-4 text-center sm:text-left">
                <p className="font-bold text-[#003333] text-lg">Thank you for your attention.</p>
                <p className="font-serif italic text-[#003333] text-xl font-bold mt-1">
                  Wassalam Alaykum Warahmatullah Wabarakatuh.
                </p>
              </div>

              {/* Speaker Signature Card */}
              <div className="pt-8 border-t border-[#003333]/15 font-sans mt-8 flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-[#fbf9f4] p-6 rounded-xl">
                <div className="w-16 h-20 rounded-lg overflow-hidden border border-[#c5a049] flex-shrink-0 relative shadow-sm">
                  <Image
                    src="/images/amir-sahib-official.jpg"
                    alt="Alhaji Alatoye Folorunso Azeez Sahib"
                    fill
                    className="object-cover object-top"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-[#003333] text-base">
                    Alhaji Alatoye Folorunso Azeez Sahib
                  </h4>
                  <p className="text-xs text-[#1c2d27]/80 font-medium">
                    Amir (National Head), Ahmadiyya Muslim Jama'at of Nigeria
                  </p>
                  <p className="text-xs text-[#1c2d27]/60 mt-1">
                    Delivered on Saturday, 5 December 2026 at National Headquarters, Ojokoro, Lagos State.
                  </p>
                </div>
              </div>

            </section>

          </div>

          {/* Footer Navigation Bar */}
          <div className="bg-[#faf8f4] border-t border-[#003333]/10 p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 font-sans">
            <Link
              href="/press-release"
              className="inline-flex items-center space-x-2 text-xs sm:text-sm font-bold text-[#003333] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Read Official Press Release</span>
            </Link>

            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrint}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#003333]/20 bg-white text-xs font-semibold text-[#003333] hover:bg-[#003333]/5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Address</span>
              </button>
              <a
                href={`https://wa.me/?text=${whatsappShareText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold shadow-sm"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share WhatsApp</span>
              </a>
            </div>
          </div>

        </div>
      </article>
    </div>
  );
}
