import { constructMetadata } from '@/lib/seo';
import JalsaRadioClient from './JalsaRadioClient';

export const metadata = constructMetadata({
  title: 'Jalsa Radio — From MKAN Radio to 25km Broadcast Engine | Jalsa Salana Nigeria',
  description:
    'The remarkable journey of Jalsa Radio: conceived in 2007 with bamboo mats and A4 paper to solve language barriers, blessed by Khilafat, and powered by JASU to broadcast across 25km in English, Yoruba, Hausa, and Etsako.',
  path: '/jalsa-radio',
  image: '/images/jalsa-radio/amir-sahib-jalsa-radio-desk.jpg',
});

export default function JalsaRadioPage() {
  return <JalsaRadioClient />;
}
