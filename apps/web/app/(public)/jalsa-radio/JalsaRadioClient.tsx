'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Radio,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Sparkles,
  MapPin,
  Users,
  Wifi,
  TowerControl as BroadcastTower,
  Mic2,
  Headphones,
  Award,
  Calendar,
  Share2,
  Check,
  ChevronRight,
  Maximize2,
  X,
  Globe,
  Languages,
  Zap,
  ArrowRight,
  Compass,
  Camera,
  BookOpen,
} from 'lucide-react';
import { useAudioPlayer } from '@/context/AudioPlayerContext';
import { JALSA_JINGLES_2026, type JingleLanguageId } from '@/lib/jingles-2026';

interface PhotoItem {
  src: string;
  title: string;
  caption: string;
  era: string;
  category: 'historic' | 'amir-visit' | 'studio';
}

const RADIO_GALLERY: PhotoItem[] = [
  {
    src: '/images/jalsa-radio/mkan-radio-pioneers-2007.jpg',
    title: 'The 2007 Pioneer Studio Booth',
    caption:
      'Where it all began: Studio booth partitioned with local bamboo mats, decorated with the original black-and-white MKAN Radio logo printed on A4 paper. Engr. Adeagbo Mansur with a founding elder.',
    era: '2007 Genesis',
    category: 'historic',
  },
  {
    src: '/images/jalsa-radio/amir-sahib-jalsa-radio-desk.jpg',
    title: 'Respected Amir Sahib at the Jalsa Radio Studio (2025)',
    caption:
      'The Respected Amir Sahib, Alhaji Alatoye Folorunso Azeez, visiting Jalsa Radio during Jalsa Salana Nigeria 2025, seated before the live microphones and audio console.',
    era: 'Jalsa Salana 2025',
    category: 'amir-visit',
  },
  {
    src: '/images/jalsa-radio/amir-sahib-live-broadcast.jpg',
    title: 'Live On-Air Address to Thousands',
    caption:
      'Through the airwaves, the spirit of Jalsa reached beyond the venue—uniting listeners wherever they were. Respected Amir Sahib delivering an on-air message during Jalsa Salana Nigeria 2025.',
    era: 'Jalsa Salana 2025',
    category: 'amir-visit',
  },
  {
    src: '/images/jalsa-radio/jalsa-radio-studio-frequencies.jpg',
    title: 'Modern Broadcast Stations & Frequency Channels',
    caption:
      'The modern Jalsa Radio studio command desk featuring Studio 1 (English 102.5 MHz), Studio 2 (Yoruba 104.5 MHz), professional condenser microphones on boom arms, and wireless relays.',
    era: 'Current Studio Facility',
    category: 'studio',
  },
  {
    src: '/images/jalsa-radio/nazim-conferring-with-amir-sahib.jpg',
    title: 'A Staff Conferring with Respected Amir Sahib',
    caption:
      'A staff member of Jalsa Radio conferring with Respected Amir Sahib on studio operations, wireless PA nodes, and simultaneous translation broadcasts.',
    era: 'Studio Visit',
    category: 'amir-visit',
  },
  {
    src: '/images/jalsa-radio/nazim-interviewing-amir-sahib.jpg',
    title: 'Studio Dialogue & Live Interaction',
    caption:
      'Inside the active broadcast booth during live programming, connecting delegates across 25+ locations on the convention grounds.',
    era: 'Live Session',
    category: 'amir-visit',
  },
  {
    src: '/images/jalsa-radio/amir-sahib-delegation-studio.jpg',
    title: 'Jama’at Leadership Delegation in the Studio',
    caption:
      'Senior elders and dignitaries accompanying Respected Amir Sahib during the official visit to the Jalsa Radio broadcast headquarters at the convention.',
    era: 'Official Delegation',
    category: 'amir-visit',
  },
];

interface RadioFrequencyItem {
  channel: string;
  freq: string;
  lang: string;
  trackId: JingleLanguageId;
  customAudioUrl?: string;
  trackTitle: string;
  description: string;
  badge: string;
}

const RADIO_FREQUENCIES: RadioFrequencyItem[] = [
  {
    channel: 'Studio 1',
    freq: '102.5 MHz',
    lang: 'English Feed · SAW',
    trackId: 'en',
    customAudioUrl: '/audio/jalsa-radio-studio1-saw.mp3',
    trackTitle: 'SAW Studio 1 Broadcast',
    description: 'Official direct convention audio and keynote addresses from the Jalsa Gah dais.',
    badge: 'SAW Audio Active',
  },
  {
    channel: 'Studio 2',
    freq: '104.5 MHz',
    lang: 'Yoruba Translation · OPE',
    trackId: 'yo',
    customAudioUrl: '/audio/jalsa-radio-studio2-ope.mp3',
    trackTitle: 'OPE Studio 2 Broadcast',
    description: 'Real-time simultaneous Yoruba translation booth serving South-West listeners.',
    badge: 'OPE Audio Active',
  },
  {
    channel: 'Studio 3',
    freq: '106.0 MHz',
    lang: 'Hausa Translation',
    trackId: 'ha',
    trackTitle: 'Hausa Broadcast Feed',
    description: 'Dedicated Hausa live commentary and lecture translation booth.',
    badge: 'Northern Outreach',
  },
  {
    channel: 'Studio 4',
    freq: '107.5 MHz',
    lang: 'Etsako & Indigenous',
    trackId: 'ar',
    trackTitle: 'Indigenous Broadcast Feed',
    description: 'Etsako and indigenous dialect translations ensuring complete linguistic inclusion.',
    badge: 'Regional Languages',
  },
];

function formatAudioTime(seconds: number): string {
  if (!seconds || isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export default function JalsaRadioClient() {
  const [selectedFreq, setSelectedFreq] = useState<RadioFrequencyItem>(RADIO_FREQUENCIES[0]);
  const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'amir-visit' | 'historic' | 'studio'>('all');
  const [copiedShare, setCopiedShare] = useState(false);

  // Dedicated HTML5 audio state for custom Studio streams (e.g. Studio 2 OPE, Studio 1 SAW)
  const studioAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isStudioPlaying, setIsStudioPlaying] = useState(false);
  const [studioTime, setStudioTime] = useState(0);
  const [studioDuration, setStudioDuration] = useState(0);
  const [studioMuted, setStudioMuted] = useState(false);

  const filteredGallery =
    galleryFilter === 'all'
      ? RADIO_GALLERY
      : RADIO_GALLERY.filter((item) => item.category === galleryFilter);

  // Global audio player integration for standard jingle channels
  const {
    isPlaying: isGlobalPlaying,
    currentTime: globalTime,
    duration: globalDuration,
    isMuted: globalMuted,
    playTrack,
    togglePlay: toggleGlobalPlay,
    seek: seekGlobal,
    toggleMute: toggleGlobalMute,
  } = useAudioPlayer();

  const isCustomStudioSelected = Boolean(selectedFreq.customAudioUrl);
  const isActivePlaying = isCustomStudioSelected ? isStudioPlaying : isGlobalPlaying;
  const displayTime = isCustomStudioSelected ? studioTime : globalTime;
  const displayDuration = isCustomStudioSelected ? studioDuration : globalDuration;
  const displayMuted = isCustomStudioSelected ? studioMuted : globalMuted;

  useEffect(() => {
    const audio = studioAudioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setStudioTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setStudioDuration(audio.duration || 0);
    const onEnded = () => {
      setIsStudioPlaying(false);
      setStudioTime(0);
    };
    const onPlay = () => setIsStudioPlaying(true);
    const onPause = () => setIsStudioPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, []);

  // Stop local studio audio if global audio starts playing elsewhere
  useEffect(() => {
    if (isGlobalPlaying && studioAudioRef.current && !studioAudioRef.current.paused) {
      studioAudioRef.current.pause();
    }
  }, [isGlobalPlaying]);

  const handleTuneIn = (freqItem: RadioFrequencyItem) => {
    const isSameChannel = selectedFreq.channel === freqItem.channel;
    setSelectedFreq(freqItem);

    if (freqItem.customAudioUrl) {
      // Pause global promo jingle player if currently active
      if (isGlobalPlaying) {
        toggleGlobalPlay();
      }
      const audio = studioAudioRef.current;
      if (!audio) return;

      const resolvedTarget = new URL(freqItem.customAudioUrl, window.location.origin).href;
      if (!audio.src || audio.src !== resolvedTarget) {
        audio.src = freqItem.customAudioUrl;
        audio.currentTime = 0;
        setStudioTime(0);
        setStudioDuration(0);
        audio
          .play()
          .then(() => setIsStudioPlaying(true))
          .catch((err) => {
            console.warn('Studio audio playback prevented:', err);
            setIsStudioPlaying(false);
          });
      } else if (isSameChannel && !audio.paused) {
        audio.pause();
      } else {
        audio
          .play()
          .then(() => setIsStudioPlaying(true))
          .catch((err) => {
            console.warn('Studio audio playback prevented:', err);
            setIsStudioPlaying(false);
          });
      }
    } else {
      // Pause custom studio stream if active
      if (studioAudioRef.current && !studioAudioRef.current.paused) {
        studioAudioRef.current.pause();
      }
      if (isSameChannel && isGlobalPlaying) {
        toggleGlobalPlay();
      } else {
        playTrack(freqItem.trackId, true);
      }
    }
  };

  const handleToggleCurrent = () => {
    handleTuneIn(selectedFreq);
  };

  const handleSeek = (seconds: number) => {
    if (isCustomStudioSelected) {
      const audio = studioAudioRef.current;
      if (!audio) return;
      const clamped = Math.max(0, Math.min(seconds, audio.duration || 0));
      audio.currentTime = clamped;
      setStudioTime(clamped);
    } else {
      seekGlobal(seconds);
    }
  };

  const handleToggleMute = () => {
    if (isCustomStudioSelected) {
      const audio = studioAudioRef.current;
      if (!audio) return;
      audio.muted = !audio.muted;
      setStudioMuted(audio.muted);
    } else {
      toggleGlobalMute();
    }
  };

  const handleShareStory = () => {
    if (typeof window === 'undefined') return;
    const url = 'https://jalsasalana.ng/jalsa-radio';
    const text =
      '📻 Discover the inspiring journey of Jalsa Radio: from a 2007 bamboo-mat booth with an A4 logo to a 25km multi-language broadcast engine uniting thousands at Jalsa Salana Nigeria!\n\nRead & listen: ' +
      url;
    if (navigator.share) {
      navigator.share({ title: 'Jalsa Radio Story', text, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-[#001818] text-white selection:bg-[#c5a049] selection:text-[#002222]">
      {/* ── Top Live Radio Telemetry Strip ── */}
      <div className="bg-[#002222] border-b border-[#024542] py-2 px-4 text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
            </span>
            <span className="font-bold text-rose-400 tracking-wider uppercase text-[11px]">
              ON-AIR BROADCAST STATION
            </span>
            <span className="text-white/30 hidden sm:inline">|</span>
            <span className="text-white/70 hidden sm:inline">
              FM Transmission Range: <strong className="text-[#b0e892]">25 Kilometers</strong>
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-white/80">
            <span className="hidden md:inline text-white/50">Simultaneous Broadcasts:</span>
            <div className="flex items-center gap-1.5 font-bold">
              <span className="bg-[#024542] text-[#b0e892] px-2 py-0.5 rounded">102.5 EN</span>
              <span className="bg-[#024542] text-[#c5a049] px-2 py-0.5 rounded">104.5 YO</span>
              <span className="bg-[#024542] text-white px-2 py-0.5 rounded">106.0 HA</span>
              <span className="bg-[#024542] text-[#80d9c8] px-2 py-0.5 rounded">107.5 ETS</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Hero Section with Authentic Radio Vibes & Equalizer ── */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28">
        {/* Ambient atmospheric glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-[#027c68]/25 via-[#c5a049]/15 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute -left-20 top-20 w-80 h-80 bg-teal/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb & Pill */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#b0e892] mb-4">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-[#c5a049]">Airwaves of Faith</span>
            <span className="text-white/40">/</span>
            <span className="text-white">Jalsa Radio</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Main Story Lead (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#003333] border border-[#c5a049]/50 text-xs font-bold text-[#c5a049] shadow-soft">
                <Radio className="w-3.5 h-3.5 text-[#b0e892] animate-pulse" />
                <span>The Wireless Lifeline of Jalsa Salana Nigeria</span>
              </div>

              <h1 className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.08]">
                From <span className="text-[#b0e892]">MKAN Radio</span> to{' '}
                <span className="bg-gradient-to-r from-[#c5a049] via-[#e6c97a] to-[#b0e892] bg-clip-text text-transparent">
                  Jalsa Radio
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-white/80 font-sans leading-relaxed">
                A Journey of Innovation and Service. How a local transmitter conceived in 2007 with
                bamboo mats and an A4 logo grew through prayer, dedication, and the support of JASU
                into a 25-kilometer multi-language wireless broadcast engine uniting thousands across
                the convention grounds and beyond.
              </p>

              {/* Radio Stats Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-[#002626] border border-[#024542] text-center">
                  <div className="font-display font-black text-2xl sm:text-3xl text-[#b0e892]">
                    25 km
                  </div>
                  <div className="text-[11px] text-white/60 font-medium uppercase tracking-wider mt-0.5">
                    FM Radius
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#002626] border border-[#024542] text-center">
                  <div className="font-display font-black text-2xl sm:text-3xl text-[#c5a049]">
                    4
                  </div>
                  <div className="text-[11px] text-white/60 font-medium uppercase tracking-wider mt-0.5">
                    Live Booths
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#002626] border border-[#024542] text-center">
                  <div className="font-display font-black text-2xl sm:text-3xl text-[#80d9c8]">
                    25+
                  </div>
                  <div className="text-[11px] text-white/60 font-medium uppercase tracking-wider mt-0.5">
                    Wireless Nodes
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#002626] border border-[#024542] text-center">
                  <div className="font-display font-black text-2xl sm:text-3xl text-white">
                    100+
                  </div>
                  <div className="text-[11px] text-white/60 font-medium uppercase tracking-wider mt-0.5">
                    Volunteers
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleToggleCurrent}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#c5a049] to-[#d8b55e] text-[#002222] font-display font-black text-xs sm:text-sm shadow-glow-gold hover:brightness-105 transition-all active:scale-95"
                >
                  {isActivePlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span>Pause {selectedFreq.channel}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current translate-x-0.5" />
                      <span>Play {selectedFreq.channel} ({selectedFreq.trackTitle})</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleShareStory}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs sm:text-sm font-bold transition-colors shadow-sm"
                >
                  {copiedShare ? (
                    <>
                      <Check className="w-4 h-4 text-[#b0e892]" />
                      <span>Story Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-[#c5a049]" />
                      <span>Share Radio Story</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right: Tactile Vintage Studio Tuner Console (5 cols) */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-gradient-to-b from-[#003030] via-[#002222] to-[#001818] border-2 border-[#c5a049]/60 p-5 sm:p-7 shadow-2xl overflow-hidden">
                <audio ref={studioAudioRef} preload="metadata" className="hidden" />
                {/* Vintage metallic screws decoration */}
                <div className="absolute top-3 left-3 w-2.5 h-2.5 rounded-full bg-white/30 border border-white/40 shadow-xs" />
                <div className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-white/30 border border-white/40 shadow-xs" />
                <div className="absolute bottom-3 left-3 w-2.5 h-2.5 rounded-full bg-white/30 border border-white/40 shadow-xs" />
                <div className="absolute bottom-3 right-3 w-2.5 h-2.5 rounded-full bg-white/30 border border-white/40 shadow-xs" />

                {/* Console Top Brand */}
                <div className="flex items-center justify-between pb-4 border-b border-[#024542]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#004040] border border-[#c5a049]/40 flex items-center justify-center text-[#b0e892]">
                      <BroadcastTower className="w-4 h-4 animate-pulse" />
                    </div>
                    <div>
                      <div className="font-display font-extrabold text-sm tracking-wide text-white">
                        JALSA RADIO RECEIVER
                      </div>
                      <div className="text-[10px] text-[#b0e892] font-mono">
                        JASU Wireless Broadcast Unit
                      </div>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full bg-rose-600/90 text-white font-mono font-bold text-[10px] flex items-center gap-1 shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    LIVE
                  </span>
                </div>

                {/* Equalizer Visualizer Bars */}
                <div className="my-5 p-4 rounded-2xl bg-black/50 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs text-white/60 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Mic2 className="w-3.5 h-3.5 text-[#c5a049]" />
                      <span>{selectedFreq.channel}</span>
                    </span>
                    <span className="text-[#b0e892] font-bold">{selectedFreq.freq}</span>
                  </div>

                  {/* Dynamic waveform visualizer */}
                  <div className="h-16 flex items-end justify-between gap-1 sm:gap-1.5 px-2">
                    {[
                      35, 60, 85, 45, 95, 70, 40, 80, 100, 65, 88, 50, 75, 92, 60, 45, 85, 98, 70,
                      55, 90, 78, 40, 65, 85, 95, 60, 40,
                    ].map((height, i) => (
                      <motion.div
                        key={i}
                        animate={
                          isActivePlaying
                            ? {
                                height: [
                                  `${Math.max(15, Math.round(height * 0.4))}%`,
                                  `${height}%`,
                                  `${Math.max(20, Math.round(height * 0.7))}%`,
                                ],
                              }
                            : { height: `${height * 0.3}%` }
                        }
                        transition={{
                          repeat: Infinity,
                          repeatType: 'reverse',
                          duration: 0.6 + (i % 5) * 0.12,
                          ease: 'easeInOut',
                        }}
                        className={`w-full rounded-full ${
                          i % 4 === 0
                            ? 'bg-[#c5a049]'
                            : i % 3 === 0
                            ? 'bg-[#b0e892]'
                            : 'bg-emerald-400'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="text-center font-mono text-[11px] text-[#b0e892]">
                    {selectedFreq.trackTitle} · {selectedFreq.badge}
                  </div>

                  {/* Inline Playback Scrubber & Controls */}
                  <div className="pt-2 border-t border-white/10 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleToggleCurrent}
                      className="w-8 h-8 rounded-full bg-[#c5a049] text-[#002222] flex items-center justify-center shrink-0 hover:brightness-110 transition active:scale-95"
                      aria-label={isActivePlaying ? 'Pause broadcast' : 'Play broadcast'}
                    >
                      {isActivePlaying ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
                      )}
                    </button>

                    <div className="flex-1 space-y-1">
                      <input
                        type="range"
                        min={0}
                        max={displayDuration || 100}
                        value={Math.min(displayTime, displayDuration || 100)}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                        aria-label="Audio playback progress"
                        className="w-full h-1.5 bg-white/15 rounded-lg appearance-none cursor-pointer accent-[#c5a049]"
                      />
                      <div className="flex items-center justify-between text-[10px] font-mono text-white/60">
                        <span>{formatAudioTime(displayTime)}</span>
                        <span>{displayDuration > 0 ? formatAudioTime(displayDuration) : '--:--'}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/75 hover:text-white transition"
                      aria-label={displayMuted ? 'Unmute audio' : 'Mute audio'}
                    >
                      {displayMuted ? (
                        <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-[#b0e892]" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Interactive Frequency Selector Knobs */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-white/70 uppercase tracking-wider">
                    Select Channel / Frequency:
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {RADIO_FREQUENCIES.map((item) => {
                      const isItemSelected = selectedFreq.channel === item.channel;
                      const isItemPlaying = isItemSelected && isActivePlaying;
                      return (
                        <button
                          key={item.channel}
                          type="button"
                          onClick={() => handleTuneIn(item)}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            isItemSelected
                              ? 'bg-[#003838] border-[#c5a049] text-white ring-2 ring-[#c5a049]/40 shadow-soft'
                              : 'bg-[#002626] border-white/10 text-white/70 hover:bg-[#003030]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[#b0e892] flex items-center gap-1.5">
                              {isItemPlaying ? (
                                <Pause className="w-3 h-3 text-[#c5a049] fill-current" />
                              ) : (
                                <Play className="w-3 h-3 text-[#c5a049] fill-current" />
                              )}
                              <span>{item.channel}</span>
                            </span>
                            <span className="font-mono text-[11px] text-[#c5a049]">{item.freq}</span>
                          </div>
                          <div className="text-[10px] text-white/80 font-medium mt-0.5 truncate">
                            {item.lang}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-note */}
                <p className="text-[11px] text-white/50 text-center mt-4">
                  Translators stationed in live booths providing simultaneous multi-dialect
                  commentary.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SPECIAL SPOTLIGHT: Amir Sahib's Historic Visit to Jalsa Radio ── */}
      <section className="relative py-16 sm:py-24 bg-gradient-to-b from-[#002020] via-[#002828] to-[#001c1c] border-y border-[#024542]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#024542] border border-[#b0e892]/40 text-xs font-bold text-[#b0e892]">
              <Award className="w-3.5 h-3.5 text-[#c5a049]" />
              <span>Royal Inspection &amp; Leadership Blessing</span>
            </div>
            <h2 className="font-display font-black text-2xl sm:text-4xl text-white tracking-tight">
              The Respected Amir Sahib Visits Jalsa Radio (2025)
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              The Respected Amir Sahib,{' '}
              <strong>Alhaji Alatoye Folorunso Azeez</strong>, visited Jalsa Radio during{' '}
              <strong>Jalsa Salana Nigeria 2025</strong>, acknowledging the dedication of the team
              ensuring uninterrupted access to sermons, lectures, and announcements.
            </p>
          </div>

          {/* Featured Highlight Card: Amir Sahib On-Air */}
          <div className="rounded-3xl bg-[#003333] border-2 border-[#c5a049]/50 overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* Image (7 cols) */}
            <div className="lg:col-span-7 relative h-72 sm:h-96 lg:h-[460px] group cursor-pointer overflow-hidden">
              <Image
                src="/images/jalsa-radio/amir-sahib-live-broadcast.jpg"
                alt="Respected Amir Sahib addressing listeners live through the Jalsa Radio microphone"
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <button
                type="button"
                onClick={() =>
                  setActivePhoto({
                    src: '/images/jalsa-radio/amir-sahib-live-broadcast.jpg',
                    title: 'Live On-Air Address to Thousands',
                    caption:
                      'Through the airwaves, the spirit of Jalsa reached beyond the venue. Respected Amir Sahib delivering an on-air message broadcast live across Jamia Ilaro and surrounding towns.',
                    era: 'Live Broadcast',
                    category: 'amir-visit',
                  })
                }
                className="absolute bottom-4 right-4 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white border border-white/20 transition-colors"
                title="View full resolution"
              >
                <Maximize2 className="w-4 h-4 text-[#c5a049]" />
              </button>
              <div className="absolute bottom-4 left-4 text-xs font-display font-bold text-white bg-black/60 px-3 py-1 rounded-lg backdrop-blur-sm border border-white/10">
                Respected Amir Sahib on the Jalsa Radio Microphone
              </div>
            </div>

            {/* Content & Quote (5 cols) */}
            <div className="lg:col-span-5 p-6 sm:p-10 space-y-6">
              <div className="space-y-3">
                <span className="text-xs uppercase font-display font-extrabold tracking-widest text-[#b0e892]">
                  Spiritual Airwaves
                </span>
                <blockquote className="font-display font-bold text-lg sm:text-xl text-white leading-relaxed italic border-l-4 border-[#c5a049] pl-4">
                  &ldquo;Through the airwaves, the spirit of Jalsa reached beyond the
                  venue—uniting listeners wherever they were.&rdquo;
                </blockquote>
              </div>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                Seated at the studio console with delegates and youth engineers, Respected Amir Sahib observed
                first-hand how speeches delivered from the main marquee were translated in real-time
                and relayed to over 25 remote duty zones—including the clinic, kitchen, and security
                gates—guaranteeing that duty holders never missed the spiritual blessings of the
                convention.
              </p>

              <div className="pt-2 flex items-center gap-3 border-t border-[#024542]">
                <div className="w-10 h-10 rounded-full bg-[#004040] border border-[#c5a049] flex items-center justify-center font-bold text-sm text-[#b0e892]">
                  FA
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-white">
                    Alhaji Alatoye Folorunso Azeez
                  </div>
                  <div className="text-[11px] text-[#c5a049]">Respected Amir Sahib, Ahmadiyya Muslim Jama’at Nigeria</div>
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Photo Grid: The Visit Moments */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                src: '/images/jalsa-radio/amir-sahib-jalsa-radio-desk.jpg',
                title: 'Official Studio Inspection',
                desc: 'Respected Amir Sahib seated before the live condenser microphones and dual-channel monitors.',
              },
              {
                src: '/images/jalsa-radio/nazim-conferring-with-amir-sahib.jpg',
                title: 'A Staff of the Radio Conferring with Respected Amir Sahib',
                desc: 'A staff member of Jalsa Radio conferring with Respected Amir Sahib during the studio visit.',
              },
              {
                src: '/images/jalsa-radio/jalsa-radio-studio-frequencies.jpg',
                title: 'Studio 1 & Studio 2 Desks',
                desc: 'Active broadcast setup showing 102.5 MHz English and 104.5 MHz Yoruba transmitters.',
              },
            ].map((card, idx) => (
              <div
                key={idx}
                className="group relative rounded-2xl bg-[#002626] border border-[#024542] overflow-hidden hover:border-[#c5a049]/60 transition-all hover:shadow-soft"
              >
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={card.src}
                    alt={card.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                </div>
                <div className="p-4 space-y-1">
                  <h4 className="font-display font-bold text-sm text-[#b0e892]">{card.title}</h4>
                  <p className="text-xs text-white/70 line-clamp-2">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── THE COMPLETE CHRONICLE: FROM 2007 MKAN TO TODAY ── */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <span className="text-xs uppercase font-display font-extrabold tracking-widest text-[#c5a049]">
            Historical Milestones
          </span>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight">
            The Inspiring Evolution of Jalsa Radio
          </h2>
          <p className="text-sm text-white/75">
            How a humble grassroots initiative overcame language barriers and blossomed into a
            cornerstone of Ahmadiyya national conventions in Nigeria.
          </p>
        </div>

        {/* Milestone Steps Timeline */}
        <div className="space-y-12">
          {/* Step 1: 2007 Genesis & Bamboo Booth */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Historic Image (5 cols) */}
            <div className="lg:col-span-5 relative h-72 sm:h-80 rounded-3xl overflow-hidden border-2 border-[#c5a049]/40 bg-black/60 shadow-xl group cursor-pointer">
              <Image
                src="/images/jalsa-radio/mkan-radio-pioneers-2007.jpg"
                alt="Original 2007 MKAN Radio booth with bamboo mats and A4 printed logo"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-xs text-white/90 font-medium bg-black/60 backdrop-blur-sm p-2 rounded-xl border border-white/10">
                📸 <strong>2007 Original Studio:</strong> Bamboo mats &amp; A4 logo
              </div>
            </div>

            {/* Story Text (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-[#c5a049] text-[#002222] font-display font-black text-xs uppercase tracking-wider">
                  2007 · The Genesis
                </span>
                <span className="text-xs text-[#b0e892] font-mono">500m Prototype</span>
              </div>

              <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                The Need: Bridging Nigeria’s Linguistic Diversity
              </h3>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                The vision behind <strong>MKAN Radio</strong> was born out of a critical need for
                better comprehension during Majlis Khuddam-ul-Ahmadiyya Nigeria (MKAN) National
                programs. Given Nigeria&apos;s rich linguistic diversity—and the fact that roughly 90%
                of our lectures are delivered in English—effective communication remained a
                challenge for many delegates.
              </p>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                In 2007, <strong>Engr. Adeagbo Mansur</strong> was contacted to design a solution.
                He conceived and designed a localized FM radio transmitter system. Translators stationed
                in a booth listened to the live English lectures and provided simultaneous
                translations, allowing members within range to tune into dedicated frequencies on
                their mobile radios.
              </p>

              <div className="p-3.5 rounded-2xl bg-[#002626] border border-[#024542] text-xs text-white/70 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#c5a049] shrink-0 mt-0.5" />
                <span>
                  The first prototype covered a 500-meter radius at the 2007 MKAN National Ijtema.
                  The studio was partitioned with local mats and decorated with a black-and-white
                  logo printed on A4 paper!
                </span>
              </div>
            </div>
          </div>

          {/* Step 2: 2016 AYAAG & Khilafat Blessing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-6 border-t border-[#024542]">
            {/* Story Text (7 cols) */}
            <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-[#b0e892] text-[#002222] font-display font-black text-xs uppercase tracking-wider">
                  2016 · Khilafat Prayers
                </span>
                <span className="text-xs text-[#c5a049] font-mono">AYAAG Ijebu</span>
              </div>

              <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                The Royal Blessing of Hazrat Khalifatul Masih V (aba)
              </h3>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                By the 2016 All-Yoruba Ahmadiyya Agricultural Gathering (AYAAG) in Ijebu, Ogun State,
                the initiative had grown significantly, broadcasting live to the surrounding community.
                During that gathering, a formal letter was submitted to His Holiness,{' '}
                <strong>Hazrat Mirza Masroor Ahmad (may Allah be his Helper)</strong>, seeking his
                blessed prayers for the radio project to become a source of lasting benefit for the
                Jama&apos;at.
              </p>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                Shortly after, by the grace of Allah, the locally fabricated transmitter underwent a
                major transformation—upgraded to standard specifications with a sleek, durable
                casing. The innovation was quickly adopted by all auxiliary bodies: Majlis Ansarullah,
                Lajna Ima&apos;illah, and the National Jalsa Salana.
              </p>
            </div>

            {/* Visual Callout Card (5 cols) */}
            <div className="lg:col-span-5 order-1 lg:order-2 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#003333] to-[#002020] border-2 border-[#b0e892]/40 shadow-xl space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#004040] border border-[#b0e892] flex items-center justify-center text-[#b0e892] mx-auto">
                <Globe className="w-7 h-7" />
              </div>
              <h4 className="font-display font-bold text-lg text-white">
                Adoption by All Auxiliaries
              </h4>
              <p className="text-xs text-white/80 leading-relaxed">
                From MKAN Ijtema to Ansarullah, Lajna Ima’illah, and Jalsa Salana, every national
                gathering adopted the wireless translation system to ensure no member was left behind.
              </p>
            </div>
          </div>

          {/* Step 3: JASU Partnership & 25KM Long-Range Upgrade */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-6 border-t border-[#024542]">
            {/* Visual (5 cols) */}
            <div className="lg:col-span-5 relative h-72 sm:h-80 rounded-3xl overflow-hidden border-2 border-[#c5a049]/40 bg-black/60 shadow-xl group">
              <Image
                src="/images/jalsa-radio/jalsa-radio-studio-frequencies.jpg"
                alt="Current Jalsa Radio studio setup"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-xs text-white/90 font-medium bg-black/60 backdrop-blur-sm p-2 rounded-xl border border-white/10">
                📡 <strong>JASU Upgrade:</strong> 25km transmitter &amp; 4 studio booths
              </div>
            </div>

            {/* Story Text (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-[#c5a049] to-[#d8b55e] text-[#002222] font-display font-black text-xs uppercase tracking-wider">
                  The Turning Point · JASU
                </span>
                <span className="text-xs text-[#b0e892] font-mono">25KM Expansion</span>
              </div>

              <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                Official Evolution: Becoming Jalsa Radio
              </h3>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                A major turning point came through the visionary support of the Jalsa Salana
                Committee (now known as the <strong>Jalsa Administrative Set-Up, or JASU</strong>),
                which facilitated the procurement of a high-power, long-range transmitter covering up
                to <strong>25 kilometers</strong>.
              </p>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                This upgrade enabled listeners across the entire area to tune in either to the direct
                English feed or to live translations in three indigenous languages:{' '}
                <strong className="text-[#b0e892]">Yoruba, Hausa, and Etsako</strong>. With this
                adoption, MKAN Radio officially evolved into <strong>Jalsa Radio</strong>.
              </p>

              <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                Beyond translation, Jalsa Radio became the wireless engine supporting the Public
                Address (PA) department—replacing cumbersome wired setups with wireless transmission
                to <strong>over 25 locations</strong> across the Jalsa site (market, car parks,
                kitchen, clinic, security posts, and outer camps).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── THE PIONEER HALL OF HONOR ── */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-[#001c1c] via-[#002424] to-[#001818] border-t border-[#024542]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs uppercase font-display font-extrabold tracking-widest text-[#b0e892]">
              Pioneers of the Airwaves
            </span>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight">
              Founding Pillars &amp; Volunteers
            </h2>
            <p className="text-sm text-white/75">
              Today, Jalsa Radio is blessed with a dedicated team of over 100 volunteers across the
              country who serve selflessly during Jalsa Salana and other major Jama’at functions.
            </p>
          </div>

          {/* Pioneer Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                name: 'Engr. Adeagbo Mansur',
                role: 'Nazim, Jalsa Radio',
                highlight:
                  'Conceived, engineered, and designed the initial FM transmitter system in 2007; led continuous technological advancement for over 19 years.',
              },
              {
                name: 'Bro. Abdul Rafiu Abdul Qadir',
                role: 'Founding Pioneer',
                highlight:
                  'Instrumental in the foundational deployment, translation coordination, and logistics during the early prototype years.',
              },
              {
                name: 'Engr. Ajimoti Mubarak',
                role: 'Founding Engineer',
                highlight:
                  'Core technical engineering, transmitter frequency tuning, and studio hardware maintenance.',
              },
              {
                name: 'Bro. Yakub Abdul Sallam',
                role: 'Founding Pioneer & Audio Specialist',
                highlight:
                  'Direct Jalsa Gah sound integration, acoustic balancing, and field reception monitoring.',
              },
              {
                name: 'Bro. Jamal',
                role: 'Pioneer Broadcaster & Field Ops',
                highlight:
                  'Broadcast operations, antenna array elevation, and translation relay management.',
              },
              {
                name: 'Bro. Idris Ogunsola',
                role: 'Pioneer & Technical Officer',
                highlight:
                  'Wireless PA relay synchronization and on-site distribution across convention zones.',
              },
            ].map((pioneer, idx) => (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-[#002828] border border-[#024542] hover:border-[#c5a049]/60 transition-all shadow-soft flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-xl bg-[#003838] border border-[#c5a049]/40 flex items-center justify-center font-bold text-xs text-[#b0e892]">
                      {idx + 1}
                    </span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#024542] text-[#c5a049]">
                      Pioneer
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{pioneer.name}</h3>
                  <div className="text-xs text-[#b0e892] font-medium">{pioneer.role}</div>
                  <p className="text-xs text-white/70 leading-relaxed pt-1">{pioneer.highlight}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Volunteer Corps Tribute Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#003333] via-[#024542] to-[#002626] border-2 border-[#c5a049]/50 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#b0e892]" />
                <h4 className="font-display font-extrabold text-lg text-white">
                  Over 100 Volunteers Nationwide
                </h4>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                From antenna rigging to live translation, audio mixing, and wireless node monitoring,
                the entire operation runs on the spirit of Waqf and voluntary service for the sake of
                Allah.
              </p>
            </div>

            <div className="italic font-display text-xs text-[#e6c97a] border-l-2 border-[#c5a049] pl-4 sm:max-w-xs shrink-0">
              &ldquo;May Allah, the Exalted, continue to bless and advance Jalsa Radio, and use it as a
              lasting instrument for the upliftment of Jama&apos;at-e-Ahmadiyya.&rdquo;
              <div className="font-bold text-white mt-1.5 not-italic">
                — Engr. Adeagbo Mansur, Nazim Jalsa Radio
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── COMPLETE FIRST-PERSON CHRONICLE BY NAZIM JALSA RADIO ── */}
      <section className="py-16 sm:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[#024542]">
        <div className="rounded-3xl bg-[#002222] border border-[#c5a049]/40 p-6 sm:p-10 lg:p-12 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#024542]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#003333] border border-[#c5a049]/40 text-xs font-bold text-[#c5a049]">
                <BookOpen className="w-3.5 h-3.5 text-[#b0e892]" />
                <span>Founder&apos;s First-Hand Account</span>
              </div>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
                From MKAN Radio to Jalsa Radio: A Journey of Innovation and Service
              </h2>
            </div>
            <div className="text-left sm:text-right text-xs text-white/70">
              <div className="font-bold text-[#b0e892] text-sm">Engr. Adeagbo Mansur</div>
              <div>Nazim, Jalsa Radio</div>
            </div>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-white/85 leading-relaxed font-sans">
            <p>
              The vision behind MKAN Radio was born out of a need for better comprehension during
              Majlis Khuddam-ul-Ahmadiyya Nigeria (MKAN) National programs. Given Nigeria&apos;s rich
              linguistic diversity—and the fact that roughly 90% of our lectures are delivered in
              English—effective communication remained a challenge for many members.
            </p>
            <p>
              In 2007, I was contacted to design a solution that would allow attendees to follow the
              proceedings in their own native languages. To achieve this, I conceived and designed an
              FM radio transmitter system.
            </p>
            <p>
              The concept was straightforward yet impactful: translators stationed in a booth would
              listen to the live English lectures and provide simultaneous translations, allowing
              members within range to tune into a dedicated frequency on their mobile radios and
              listen in their local dialects.
            </p>
            <p>
              The first prototype was successfully deployed during the 2007 MKAN National Ijtema. With
              a coverage radius of 500 meters, members within the vicinity could seamlessly follow
              the proceedings. By the 2016 (AYAAG) in Ijebu, Ogun State, the initiative had grown
              significantly, allowing the entire event to be broadcast live to the surrounding
              community.
            </p>
            <p>
              During that same 2016 gathering, a letter was written to His Holiness, Hazrat Mirza
              Masroor Ahmad (may Allah be his Helper), seeking his prayers and blessings for the
              radio project to become a source of benefit for the Jama&apos;at. Shortly after, by the
              grace of Allah, the locally fabricated transmitter underwent a major
              transformation—upgraded to standard specifications with a sleek, durable casing.
              Alhamdulillah, the innovation was quickly adopted by all auxiliary bodies—Majlis
              Ansarullah, Lajna Ima&apos;illah, and the Jalsa Salana—for their respective national
              events.
            </p>
            <p>
              From humble beginnings—where our &ldquo;studio&rdquo; was partitioned with local mats
              and decorated with a black-and-white logo printed on A4 paper—we began establishing
              standard broadcasting facilities. A major turning point came through the support of the
              Jalsa Salana Committee (now known as the Jalsa Administrative Set-Up, or JASU), which
              facilitated the procurement of a long-range transmitter covering up to 25 kilometers.
              This upgrade dramatically expanded our reach, enabling listeners across the entire area
              to tune in either to the direct English feed or to live translations in three
              indigenous languages: Yoruba, Hausa, and Etsako.
            </p>
            <p>
              With this adoption by JASU, MKAN Radio officially evolved into Jalsa Radio. The upgraded
              setup now features four dedicated translation booths alongside a main control studio
              receiving direct audio feeds from the Jalsa Gah. Beyond translation, Jalsa Radio has
              become the wireless engine supporting the Public Address (PA) department—replacing
              cumbersome wired setups with wireless transmission to over 25 locations across the
              Jalsa site. As a result, duty holders and attendees at the market, car parks, kitchen,
              clinic, security posts, and other areas outside the main marquee can stay connected to
              the live proceedings.
            </p>
            <p>
              Today, Jalsa Radio is blessed with a dedicated team of over 100 volunteers across the
              country who serve during Jalsa Salana and other major Jama&apos;at functions. This
              remarkable journey was made possible through the foundational efforts of pioneers such
              as Brother Abdul Rafiu Abdul Qadir, Engr. Adeagbo Mansur, Engr. Ajimoti Mubarak, Bro
              Yakub Abdul Sallam, Bro Jamal, Bro Idris Ogunsola and many others who joined us later.
            </p>
            <p className="font-semibold text-[#e6c97a] italic pt-2">
              May Allah, the Exalted, continue to bless and advance Jalsa Radio, and use it as a
              lasting instrument for the upliftment of Jama&apos;at-e-Ahmadiyya.
            </p>
          </div>

          <div className="pt-5 border-t border-[#024542] flex items-center justify-between flex-wrap gap-3 text-xs">
            <div>
              <div className="font-display font-bold text-white text-sm">Engr. Adeagbo Mansur</div>
              <div className="text-[#c5a049]">Nazim, Jalsa Radio</div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#003333] text-[#b0e892] border border-[#024542] font-mono">
              2007 – 2026 Broadcast Chronicle
            </span>
          </div>
        </div>
      </section>

      {/* ── COMPLETE 7-PHOTO ARCHIVE & STUDIO GALLERY ── */}
      <section className="py-16 sm:py-24 bg-[#001414] border-t border-[#024542]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#002828] border border-[#c5a049]/40 text-xs font-bold text-[#c5a049]">
                <Camera className="w-3.5 h-3.5 text-[#b0e892]" />
                <span>Visual Broadcast Archive (7 Historic Photos)</span>
              </div>
              <h2 className="font-display font-black text-3xl sm:text-4xl text-white tracking-tight">
                Inside the Jalsa Radio Studios &amp; Legacy
              </h2>
              <p className="text-sm text-white/75">
                Explore every captured milestone—from the 2007 bamboo-mat pioneer booth to Respected
                Amir Sahib&apos;s 2025 live broadcast visit and the multi-frequency command desks.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Photos (7)' },
                  { id: 'amir-visit', label: 'Respected Amir Sahib Visit (5)' },
                  { id: 'historic', label: '2007 Origins' },
                  { id: 'studio', label: 'Studio Setup' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGalleryFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                    galleryFilter === tab.id
                      ? 'bg-[#c5a049] text-[#002222] border-[#c5a049] shadow-sm'
                      : 'bg-[#002424] text-white/75 border-[#024542] hover:border-[#c5a049]/50 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((photo) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setActivePhoto(photo)}
                className="group text-left rounded-2xl bg-[#002222] border border-[#024542] hover:border-[#c5a049]/70 overflow-hidden transition-all shadow-soft flex flex-col"
              >
                <div className="relative w-full h-60 overflow-hidden bg-black/50">
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 text-[10px] font-bold uppercase tracking-wider text-[#b0e892]">
                    {photo.era}
                  </span>
                  <span className="absolute bottom-3 right-3 p-2 rounded-xl bg-black/60 text-[#c5a049] border border-white/15 opacity-90 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="p-5 space-y-1.5 flex-grow">
                  <h3 className="font-display font-bold text-base text-white group-hover:text-[#c5a049] transition-colors">
                    {photo.title}
                  </h3>
                  <p className="text-xs text-white/75 leading-relaxed line-clamp-3">
                    {photo.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── PHOTO LIGHTBOX MODAL ── */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
            onClick={() => setActivePhoto(null)}
          >
            <div
              className="relative max-w-4xl w-full max-h-[90vh] bg-[#002222] rounded-3xl overflow-hidden border border-[#c5a049]/60 p-4 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black/90 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden">
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  fill
                  className="object-contain"
                />
              </div>

              <div className="space-y-1 px-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#c5a049] text-[#002222]">
                    {activePhoto.era}
                  </span>
                  <h3 className="font-display font-bold text-base text-white">
                    {activePhoto.title}
                  </h3>
                </div>
                <p className="text-xs text-white/80 leading-relaxed">{activePhoto.caption}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
