import React from 'react';
import { Metadata } from 'next';
import PressReleaseClient from './PressReleaseClient';

export const metadata: Metadata = {
  title: 'Official Press Release: 72nd Jalsa Salana Nigeria 2026 | Ahmadiyya Muslim Community',
  description: 'The Ahmadiyya Muslim Community in Nigeria announces its 72nd Jalsa Salana (Annual Convention) to hold from 18 to 20 December 2026 at Jamia Ahmadiyya, Ilaro, Ogun State, under the theme: Observing Justice and Human Rights: The Foundation for True Global Peace.',
  keywords: [
    'Ahmadiyya Muslim Community Nigeria',
    '72nd Jalsa Salana Nigeria 2026',
    'Press Release Jalsa Salana',
    'Alhaji Alatoye Folorunso Azeez',
    'Observing Justice and Human Rights',
    'Jamia Ahmadiyya Ilaro',
    'Minaret University Ikirun',
    'Global Peace',
    'Ahmadiyya Press Conference'
  ],
  openGraph: {
    title: 'Press Release: 72nd Jalsa Salana Nigeria 2026 Announced',
    description: 'Ahmadiyya Muslim Community to hold 72nd Annual Convention in Ilaro, Ogun State, championing Justice and Human Rights as foundations for true global peace.',
    url: 'https://jalsasalana.ng/press-release',
    siteName: 'Jalsa Salana Nigeria',
    images: [
      {
        url: 'https://jalsasalana.ng/images/amir-sahib-official.jpg',
        width: 1080,
        height: 1350,
        alt: 'Alhaji Alatoye Folorunso Azeez Sahib - Amir, Ahmadiyya Muslim Jamaat of Nigeria',
      },
    ],
    locale: 'en_NG',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Official Press Release: 72nd Jalsa Salana Nigeria 2026',
    description: 'Ahmadiyya Muslim Community in Nigeria holds 72nd Jalsa Salana on 18–20 Dec 2026 under the theme "Observing Justice and Human Rights: The Foundation for True Global Peace".',
    images: ['https://jalsasalana.ng/images/amir-sahib-official.jpg'],
  },
};

export default function PressReleasePage() {
  return <PressReleaseClient />;
}
