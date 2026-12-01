import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, User, ArrowRight } from 'lucide-react';
import HeroCompanionBar from './HeroCompanionBar';

interface Props {
  heroArticle?: any;
  secondaryArticles?: any[];
}

export default function HeroSection({ heroArticle, secondaryArticles = [] }: Props) {
  if (!heroArticle && secondaryArticles.length === 0) return null;

  return (
    <section className="pt-6 sm:pt-12 pb-12 sm:pb-16 bg-[#fcfbf8] border-b border-stone-200 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean two-column editorial grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* ── Main Story: Left 8 cols ── */}
          {heroArticle && (
            <div className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-stone-200 group">
              {/* Clean editorial photograph frame */}
              <Link
                href={`/blog/${heroArticle.slug}`}
                className="block relative aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden bg-stone-100 border border-stone-200 mb-6"
              >
                <Image
                  src={heroArticle.featuredImage || '/images/jalsa_gallery/jalsa-main-stage-keynote-podium.jpg'}
                  alt={heroArticle.title}
                  fill
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                  priority
                />
                {/* Subtle bottom shading */}
                <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/40 to-transparent" />

                {/* Category label */}
                <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4">
                  <span className="px-2.5 py-1 rounded bg-[#003333]/90 text-white text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">
                    {heroArticle.categories?.[0]?.name || 'Cover Story'}
                  </span>
                </div>
              </Link>

              {/* Text block */}
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#027c68]">
                    Lead Dispatch
                  </span>
                  <span className="text-stone-300">·</span>
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-stone-500">
                    Official Editorial
                  </span>
                </div>

                <Link href={`/blog/${heroArticle.slug}`}>
                  <h1 className="font-serif font-bold text-2xl sm:text-4xl lg:text-[2.6rem] text-[#0c2320] group-hover:text-[#027c68] transition-colors duration-200 mb-3 sm:mb-4 leading-[1.15] tracking-tight">
                    {heroArticle.title}
                  </h1>
                </Link>

                {heroArticle.subtitle && (
                  <p className="text-stone-600 text-sm sm:text-base leading-relaxed mb-4 sm:mb-5 max-w-xl font-sans">
                    {heroArticle.subtitle}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm text-stone-500 pb-2">
                  <div className="flex items-center gap-2 font-medium text-stone-800">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center text-[#003333]">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <span>{heroArticle.author?.name || 'Editorial Board'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-stone-600 font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#027c68]" />
                    <span>{heroArticle.readingTime || 5} min read</span>
                  </div>
                  <time className="text-stone-500 font-medium">
                    {heroArticle.publishedAt
                      ? new Date(heroArticle.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                      : 'October 2026'}
                  </time>
                </div>

                {/* Delegate Convention Help Search Bar */}
                <HeroCompanionBar />
              </div>
            </div>
          )}

          {/* ── Secondary Stories: Right 4 cols ── */}
          <div className="lg:col-span-4 flex flex-col gap-1">
            <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-[#003333]">
              <h2 className="text-xs font-display font-bold tracking-[0.14em] uppercase text-[#003333]">
                Recent Dispatches
              </h2>
              <Link href="/blog" className="text-xs font-semibold text-[#027c68] hover:text-[#003333] flex items-center gap-1 transition-colors">
                <span>All Articles</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-0 divide-y divide-stone-200">
              {secondaryArticles.slice(0, 3).map((article: any, index: number) => (
                <article
                  key={article.id || index}
                  className="py-4 first:pt-1 last:pb-0 group"
                >
                  <div className="flex gap-3.5 items-start">
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#027c68] mb-1 block">
                        {article.categories?.[0]?.name || 'Editorial'}
                      </span>

                      <Link href={`/blog/${article.slug}`}>
                        <h3 className="font-serif font-bold text-[16px] text-stone-900 group-hover:text-[#027c68] transition-colors line-clamp-2 leading-snug mb-1.5">
                          {article.title}
                        </h3>
                      </Link>

                      <div className="flex items-center gap-2 text-[11px] text-stone-500">
                        <span className="font-medium text-stone-700 truncate">{article.author?.name}</span>
                        <span>·</span>
                        <span>{article.readingTime || 4} min read</span>
                      </div>
                    </div>

                    <Link
                      href={`/blog/${article.slug}`}
                      className="block relative w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-stone-100 border border-stone-200"
                    >
                      <Image
                        src={article.featuredImage || '/images/jalsa_gallery/jalsa-crowd-marquee-gathering.jpg'}
                        alt={article.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
