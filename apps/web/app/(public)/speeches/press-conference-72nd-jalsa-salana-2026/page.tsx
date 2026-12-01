import React from 'react';
import { Metadata } from 'next';
import AmirPressConferenceSpeechClient from './AmirPressConferenceSpeechClient';

export const metadata: Metadata = {
  title: 'Press Conference Speech by Respected Amir Sahib: 72nd Jalsa Salana 2026 | AMJN',
  description: 'Full text of the Press Conference Address delivered by Alhaji Alatoye Folorunso Azeez Sahib, Amir, Ahmadiyya Muslim Jama’at of Nigeria, under the theme: "Observing Justice and Human Rights: The Foundation for True Global Peace".',
  keywords: [
    'Alhaji Alatoye Folorunso Azeez Sahib',
    'Amir Ahmadiyya Nigeria',
    'Press Conference Speech 72nd Jalsa Salana',
    'Observing Justice and Human Rights',
    'Foundation for True Global Peace',
    'Minaret University Ikirun MUI',
    'Jalsa Salana 2026 Ilaro',
    'Ahmadiyya Muslim Jamaat of Nigeria'
  ],
  openGraph: {
    title: 'Observing Justice and Human Rights: Address by Amir Alhaji Alatoye Folorunso Azeez Sahib',
    description: 'Press Conference Address on the 72nd Jalsa Salana Nigeria 2026. "There can be no genuine peace without justice, and no respect for human rights where human dignity is treated as negotiable."',
    url: 'https://jalsasalana.ng/speeches/press-conference-72nd-jalsa-salana-2026',
    siteName: 'Jalsa Salana Nigeria',
    images: [
      {
        url: 'https://jalsasalana.ng/images/amir-sahib-official.jpg',
        width: 1080,
        height: 1350,
        alt: 'Alhaji Alatoye Folorunso Azeez Sahib, Amir of Ahmadiyya Muslim Jamaat of Nigeria',
      },
    ],
    locale: 'en_NG',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Address by Respected Amir Sahib: 72nd Jalsa Salana Press Conference',
    description: 'Observing Justice and Human Rights: The Foundation for True Global Peace. Delivered by Alhaji Alatoye Folorunso Azeez Sahib.',
    images: ['https://jalsasalana.ng/images/amir-sahib-official.jpg'],
  },
};

export default function AmirPressConferenceSpeechPage() {
  return <AmirPressConferenceSpeechClient />;
}
