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
  Download, 
  FileText, 
  Sparkles, 
  ArrowRight, 
  ExternalLink,
  Award,
  BookOpen,
  Radio,
  Building,
  Flag,
  Globe,
  MessageCircle,
  HelpCircle
} from 'lucide-react';

export default function PressReleaseClient() {
  const [copied, setCopied] = useState(false);

  const fullReleaseText = `AHMADIYYA MUSLIM COMMUNITY TO HOLD 72ND JALSA SALANA, CHAMPION JUSTICE AND HUMAN RIGHTS AS FOUNDATIONS FOR GLOBAL PEACE

The Ahmadiyya Muslim Community in Nigeria will hold its 72nd Jalsa Salana (Annual Convention) from Friday, 18 December, to Sunday, 20 December 2026, at the Conference Ground, Jamia Ahmadiyya, Ilaro, Ogun State.

The three-day spiritual and educational gathering will be held under the theme, “Observing Justice and Human Rights: The Foundation for True Global Peace.” The theme reflects the Community's commitment to promoting justice, human dignity, religious tolerance and peaceful coexistence at a time when the world continues to grapple with armed conflicts, human rights violations, religious intolerance and deepening social divisions.

The convention will bring together members of the Ahmadiyya Muslim Community from across Nigeria, alongside government officials, traditional rulers, religious leaders, academics, diplomats and other distinguished personalities. Journalists and representatives of various media organisations will also be invited to participate in and report on the event.

Also, the programme features religious lectures, educational sessions, congregational prayers, and other activities designed to promote spiritual development, intellectual engagement, and social responsibility. 

The opening session on Friday will feature the hoisting of the Ahmadiyya and Nigerian national flags, followed by the inaugural address by the National Amir, Alhaji Alatoye Folorunso Azeez Sahib. The address will also feature a message from the worldwide Head of the Ahmadiyya Muslim Community, Hazrat Mirza Masroor Ahmad (may Allah be his Helper).

Saturday's programme will feature the National Amir's annual progress report on the activities and achievements of the Ahmadiyya Muslim Community in Nigeria, the presentation of academic merit awards to deserving students at various levels of academic endeavours, goodwill messages from invited guests and visits to exhibition stands showcasing various activities and initiatives of the Community. A question-and-answer session will also provide participants with an opportunity for further religious engagement and discussion.

The closing day, Sunday, will feature a lecture titled “Key to National Growth and Development,” to be delivered by the Vice-Chancellor of Minaret University, Ikirun, Professor AbdurRahman Abdullah. The lecture will underscore the importance of education, integrity and responsible leadership in building a prosperous and peaceful society.

The 72nd Jalsa Salana also comes at an important period in the Community's institutional development, particularly with the commencement of full operations at Minaret University, Ikirun (MUI), an institution established by the Ahmadiyya Muslim Community. The university is currently admitting students across various faculties and departments in science and computing and management and social sciences, marking another significant contribution by the Community to educational advancement and human capital development in Nigeria.

Beyond its religious significance, Jalsa Salana provides an opportunity to reflect on the role of faith, moral values and responsible citizenship in addressing contemporary challenges. The Community maintains that lasting global peace cannot be achieved without justice, respect for human rights, mutual understanding and the protection of the dignity of every human being, irrespective of religion, ethnicity, race or nationality.

Guided by its enduring motto, “Love for All, Hatred for None,” the Ahmadiyya Muslim Community remains committed to promoting peace, fostering interfaith understanding, advancing education and contributing positively to the development of society.

Members of the public, religious leaders, government representatives and other interested individuals are warmly invited to participate in the convention and benefit from its spiritual, intellectual and educational engagements. Journalists and media organisations are particularly encouraged to attend and provide coverage of the three-day event.

Issued by:
Ahmadiyya Muslim Jama'at of Nigeria
National Headquarters,
Ojokoro, Lagos State.`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullReleaseText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://jalsasalana.ng/press-release';
  const whatsappShareText = encodeURIComponent(
    `*PRESS RELEASE: Ahmadiyya Muslim Community to Hold 72nd Jalsa Salana Nigeria 2026*\n\n` +
    `Theme: "Observing Justice and Human Rights: The Foundation for True Global Peace"\n` +
    `Dates: 18 - 20 December 2026\n` +
    `Venue: Jamia Ahmadiyya, Ilaro, Ogun State.\n\n` +
    `Read full press release & Amir Sahib's Address here:\n${shareUrl}`
  );

  return (
    <div className="bg-[#fcfbf7] text-[#1c2d27] min-h-screen py-10 print:py-0 print:bg-white">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-8 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#003333]/10 pb-4">
          <nav className="text-xs font-semibold uppercase tracking-wider text-[#003333]/60 flex items-center space-x-2">
            <Link href="/" className="hover:text-[#003333] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#003333]/80">Press Office</span>
            <span>/</span>
            <span className="text-[#003333]">Official Communiqué</span>
          </nav>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#003333]/20 bg-white hover:bg-[#003333]/5 text-xs font-medium text-[#003333] transition-colors shadow-sm"
              title="Copy Release Text"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy Text'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#003333]/20 bg-white hover:bg-[#003333]/5 text-xs font-medium text-[#003333] transition-colors shadow-sm"
              title="Print Press Release"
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
              <span>Share WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Document Container */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl shadow-xl border border-[#003333]/10 overflow-hidden print:shadow-none print:border-none">
          
          {/* Official Letterhead Header */}
          <div className="bg-[#003333] text-white p-6 sm:p-10 relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-[#c5a049]/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/15 pb-6">
              <div>
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#c5a049]/20 border border-[#c5a049]/40 text-[#c5a049] text-xs font-bold tracking-widest uppercase mb-3">
                  <Sparkles className="w-3 h-3" />
                  <span>Official Press Release • Immediate Release</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-white">
                  Ahmadiyya Muslim Jama'at of Nigeria
                </h2>
                <p className="text-sm text-emerald-200/80">
                  National Headquarters, Ojokoro, Lagos State • Islamic Republic of Nigeria
                </p>
              </div>

              <div className="text-left sm:text-right flex-shrink-0">
                <span className="text-xs uppercase tracking-wider text-emerald-300 block">Date of Release</span>
                <span className="text-sm font-bold text-white">Saturday, 5 December 2026</span>
                <span className="text-xs text-white/60 block mt-0.5">Reference: HQ/PR/2026/01</span>
              </div>
            </div>

            {/* Main Headline */}
            <h1 className="mt-8 text-2xl sm:text-4xl font-serif font-black text-[#faf8f5] leading-tight sm:leading-snug">
              AHMADIYYA MUSLIM COMMUNITY TO HOLD 72ND JALSA SALANA, CHAMPION JUSTICE AND HUMAN RIGHTS AS FOUNDATIONS FOR GLOBAL PEACE
            </h1>

            {/* Sub-bar with core facts */}
            <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="flex items-center space-x-2 text-white/90">
                <Calendar className="w-4 h-4 text-[#c5a049] flex-shrink-0" />
                <span><strong>Date:</strong> 18 – 20 December 2026</span>
              </div>
              <div className="flex items-center space-x-2 text-white/90">
                <MapPin className="w-4 h-4 text-[#c5a049] flex-shrink-0" />
                <span><strong>Venue:</strong> Jamia Ahmadiyya, Ilaro</span>
              </div>
              <div className="flex items-center space-x-2 text-white/90">
                <Globe className="w-4 h-4 text-[#c5a049] flex-shrink-0" />
                <span><strong>Theme:</strong> Justice & Human Rights</span>
              </div>
            </div>
          </div>

          {/* Quick Notice Banner Linking to Amir Sahib's Speech */}
          <div className="bg-[#003333]/5 border-y border-[#003333]/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center space-x-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#c5a049] flex-shrink-0 relative shadow-sm">
                <Image
                  src="/images/amir-sahib-official.jpg"
                  alt="Alhaji Alatoye Folorunso Azeez"
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-[#003333] uppercase tracking-wider">
                  Accompanying Keynote Address
                </p>
                <p className="text-sm font-semibold text-[#1c2d27]">
                  Press Conference Speech by National Amir, Alhaji Alatoye Folorunso Azeez Sahib
                </p>
              </div>
            </div>

            <Link
              href="/speeches/press-conference-72nd-jalsa-salana-2026"
              className="inline-flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-[#003333] hover:bg-[#004d4d] text-white text-xs font-bold transition-all shadow-md active:scale-95 flex-shrink-0"
            >
              <span>Read Amir's Full Speech</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Verbatim Press Release Body */}
          <div className="p-6 sm:p-10 space-y-6 text-[16px] sm:text-[17px] leading-relaxed text-[#1c2d27]/90 font-serif">
            
            <p className="font-semibold text-lg text-[#003333] border-l-4 border-[#c5a049] pl-4 italic bg-[#fbf9f4] py-3 rounded-r-lg">
              The Ahmadiyya Muslim Community in Nigeria will hold its 72nd Jalsa Salana (Annual Convention) from Friday, 18 December, to Sunday, 20 December 2026, at the Conference Ground, Jamia Ahmadiyya, Ilaro, Ogun State.
            </p>

            <p>
              The three-day spiritual and educational gathering will be held under the theme, <strong>“Observing Justice and Human Rights: The Foundation for True Global Peace.”</strong> The theme reflects the Community's commitment to promoting justice, human dignity, religious tolerance and peaceful coexistence at a time when the world continues to grapple with armed conflicts, human rights violations, religious intolerance and deepening social divisions.
            </p>

            <p>
              The convention will bring together members of the Ahmadiyya Muslim Community from across Nigeria, alongside government officials, traditional rulers, religious leaders, academics, diplomats and other distinguished personalities. Journalists and representatives of various media organisations will also be invited to participate in and report on the event.
            </p>

            <p>
              Also, the programme features religious lectures, educational sessions, congregational prayers, and other activities designed to promote spiritual development, intellectual engagement, and social responsibility.
            </p>

            {/* Callout Box: 3-Day Programme Schedule Summary */}
            <div className="my-8 p-6 rounded-xl bg-[#003333]/5 border border-[#003333]/15 font-sans">
              <h3 className="text-base font-bold text-[#003333] uppercase tracking-wider mb-4 flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-[#c5a049]" />
                <span>Key Programme Highlights at a Glance</span>
              </h3>

              <div className="space-y-4">
                <div className="flex items-start space-x-3 pb-3 border-b border-[#003333]/10">
                  <span className="px-2.5 py-1 rounded bg-[#003333] text-white text-xs font-bold uppercase tracking-wide">
                    Friday 18 Dec
                  </span>
                  <div className="text-sm">
                    <strong>Opening Session & Worldwide Message:</strong> Solemn hoisting of the Liwa-e-Ahmadiyyat and Nigerian national flag, followed by the inaugural address by National Amir Alhaji Alatoye Folorunso Azeez Sahib and a special message from His Holiness Hazrat Mirza Masroor Ahmad (may Allah be his Helper).
                  </div>
                </div>

                <div className="flex items-start space-x-3 pb-3 border-b border-[#003333]/10">
                  <span className="px-2.5 py-1 rounded bg-[#c5a049] text-[#003333] text-xs font-bold uppercase tracking-wide">
                    Saturday 19 Dec
                  </span>
                  <div className="text-sm">
                    <strong>Annual Report, Awards & Interactive Q&A:</strong> Annual progress report by the National Amir, AMJN Academic Merit Awards for outstanding students, goodwill addresses by dignitaries, exhibition showcases, and the interactive public Questions and Answers session.
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="px-2.5 py-1 rounded bg-[#003333] text-white text-xs font-bold uppercase tracking-wide">
                    Sunday 20 Dec
                  </span>
                  <div className="text-sm">
                    <strong>Closing Keynote & National Growth:</strong> Keynote address titled <em>“Key to National Growth and Development”</em> delivered by Professor AbdurRahman Abdullah, Vice-Chancellor of Minaret University, Ikirun, underscoring moral leadership and education.
                  </div>
                </div>
              </div>
            </div>

            {/* Minaret University Announcement Highlight */}
            <div className="my-8 p-6 rounded-xl bg-gradient-to-br from-[#003333] to-[#054d4d] text-white font-sans shadow-md">
              <div className="flex items-center space-x-2 text-[#c5a049] text-xs font-bold uppercase tracking-widest mb-2">
                <Building className="w-4 h-4" />
                <span>Historic Institutional Milestone</span>
              </div>
              <h4 className="text-xl font-bold font-serif mb-2">
                Commencement of Operations at Minaret University, Ikirun (MUI)
              </h4>
              <p className="text-sm text-emerald-100/90 leading-relaxed font-sans mb-4">
                The 72nd Jalsa Salana coincides with the commencement of full operations and admissions at Minaret University, Ikirun (MUI), an institution founded by the Ahmadiyya Muslim Community offering undergraduate degree programmes across Science & Computing, and Management & Social Sciences.
              </p>
              <div className="inline-flex items-center space-x-2 text-xs font-bold text-[#c5a049] bg-white/10 px-3 py-1.5 rounded-md border border-white/10">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Admissions currently open for the 2026/2027 Academic Session</span>
              </div>
            </div>

            <p>
              The 72nd Jalsa Salana also comes at an important period in the Community's institutional development, particularly with the commencement of full operations at Minaret University, Ikirun (MUI), an institution established by the Ahmadiyya Muslim Community. The university is currently admitting students across various faculties and departments in science and computing and management and social sciences, marking another significant contribution by the Community to educational advancement and human capital development in Nigeria.
            </p>

            <p>
              Beyond its religious significance, Jalsa Salana provides an opportunity to reflect on the role of faith, moral values and responsible citizenship in addressing contemporary challenges. The Community maintains that lasting global peace cannot be achieved without justice, respect for human rights, mutual understanding and the protection of the dignity of every human being, irrespective of religion, ethnicity, race or nationality.
            </p>

            {/* Motto Callout Banner */}
            <div className="my-8 text-center p-6 rounded-xl bg-[#c5a049]/10 border-2 border-dashed border-[#c5a049]/40 font-serif">
              <span className="text-xs font-bold uppercase tracking-widest text-[#003333]/70 font-sans block mb-1">
                The Enduring Creed of Ahmadiyya
              </span>
              <p className="text-2xl sm:text-3xl font-bold text-[#003333] tracking-tight">
                “Love for All, Hatred for None”
              </p>
              <p className="text-sm text-[#1c2d27]/70 font-sans mt-2 max-w-lg mx-auto">
                Promoting peace, fostering interfaith understanding, advancing quality education, and serving humanity with unwavering dedication.
              </p>
            </div>

            <p>
              Guided by its enduring motto, “Love for All, Hatred for None,” the Ahmadiyya Muslim Community remains committed to promoting peace, fostering interfaith understanding, advancing education and contributing positively to the development of society.
            </p>

            <p>
              Members of the public, religious leaders, government representatives and other interested individuals are warmly invited to participate in the convention and benefit from its spiritual, intellectual and educational engagements. Journalists and media organisations are particularly encouraged to attend and provide coverage of the three-day event.
            </p>

            {/* Official Signature Section */}
            <div className="pt-8 border-t border-[#003333]/15 font-sans mt-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#003333]/60 block font-semibold mb-1">
                  Issued By:
                </span>
                <p className="font-bold text-[#003333] text-base">
                  Ahmadiyya Muslim Jama'at of Nigeria
                </p>
                <p className="text-sm text-[#1c2d27]/80">
                  National Headquarters, Ojokoro, Lagos State, Nigeria.
                </p>
              </div>

              <div className="flex flex-col sm:items-end text-xs text-[#1c2d27]/70">
                <span className="font-semibold text-[#003333]">Official Press Secretariat</span>
                <span>Email: press@jalsasalana.ng</span>
                <span>Web: https://jalsasalana.ng</span>
              </div>
            </div>

          </div>

          {/* Media Desk & Accreditation Resources */}
          <div className="bg-[#faf8f4] border-t border-[#003333]/10 p-6 sm:p-10 font-sans">
            <h3 className="text-lg font-bold text-[#003333] mb-4 flex items-center space-x-2">
              <FileText className="w-5 h-5 text-[#c5a049]" />
              <span>Media Accreditation & Journalist Resources</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-lg bg-white border border-[#003333]/10">
                <h4 className="font-bold text-[#003333] mb-1">Press Passes & Accreditation</h4>
                <p className="text-xs text-[#1c2d27]/70 leading-relaxed mb-3">
                  Registered print, broadcast, and digital journalists receive designated media badge access, press galleria seating, power workstations, and high-speed Jalsa WiFi.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#003333] hover:underline"
                >
                  <span>Request Media Accreditation</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="p-4 rounded-lg bg-white border border-[#003333]/10">
                <h4 className="font-bold text-[#003333] mb-1">Live Broadcast & Radio Feeds</h4>
                <p className="text-xs text-[#1c2d27]/70 leading-relaxed mb-3">
                  Broadcasts available live via MTA International, MTA Africa, and 4-language simultaneous radio translation (English, Yoruba, Hausa, Etsako) on Jalsa Radio.
                </p>
                <Link
                  href="/radio"
                  className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#003333] hover:underline"
                >
                  <span>Tune into Jalsa Radio Hub</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-8 pt-6 border-t border-[#003333]/10 flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/speeches/press-conference-72nd-jalsa-salana-2026"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#003333] hover:bg-[#004d4d] text-white text-sm font-bold shadow-md transition-all active:scale-95"
              >
                <span>Read Amir's Press Conference Address</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg border border-[#003333]/20 bg-white hover:bg-[#003333]/5 text-xs font-semibold text-[#003333]"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Full Text'}</span>
                </button>
                <a
                  href={`https://wa.me/?text=${whatsappShareText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold shadow-sm"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share on WhatsApp</span>
                </a>
              </div>
            </div>

          </div>

        </div>
      </article>
    </div>
  );
}
