import https from 'https';
import { prisma } from '../lib/prisma';

// Grounded Jalsa knowledge context for RAG and fallback
const JALSA_KNOWLEDGE_BASE = `
JALSA SALANA NIGERIA OFFICIAL CONVENTION & LOGISTICS KNOWLEDGE BASE:
- About: Jalsa Salana is the annual convention of the Ahmadiyya Muslim Jama'at Nigeria. First introduced to Nigeria in 1916.
- Purpose & Ethos: Founded in 1891 by Hazrat Mirza Ghulam Ahmad (as), the Promised Messiah and Mahdi, in Qadian, India, to enhance religious knowledge, promote God-consciousness (Taqwa), cultivate mutual affection, and foster spiritual brotherhood.
- Universal Motto: "Love for All, Hatred for None".
- Global Head & Khilafat: Under the spiritual direction of Hazrat Mirza Masroor Ahmad (aba), the Fifth Caliph and worldwide Head of the Ahmadiyya Muslim Community. MTA International broadcasts the convention live worldwide.
- 72nd Jalsa Salana Nigeria (Upcoming Milestone):
  * Dates: Friday, December 18 to Sunday, December 20, 2026.
  * Venue: Jamia Ahmadiyya Ilaro, Ogun State, Nigeria (GPS: 6.8619744° N, 3.0122307° E).
  * Google Maps Navigation: https://www.google.com/maps/place/Jalsa+Salana+Convention/@6.8613071,3.0148361,215m/data=!3m1!1e3!4m6!3m5!1s0x103b0f00606a77ef:0x742b31c844fa0745!8m2!3d6.8619744!4d3.0122307!16s%2Fg%2F11y2fqwp_k?entry=ttu
  * Theme: "Observing Justice and Human Rights: The foundation for true Global Peace".
  * Quranic Foundation: Surah An-Nahl (16:91) and Surah An-Nisa (4:136).
  * Expected Attendance: 45,000+ delegates from all 36 Nigerian states and international delegations (Ghana, Benin, UK, Canada).
  * National Amir: Alhaji Barrister Alatoye Folorunso Azeez (National Amir, Ahmadiyya Muslim Jama'at Nigeria).
- Logistics, Facilities & Ground Layout at Jamia Ilaro:
  * Male Jalsa Gah (Left Sector): Main Men's Marquee (capacity 15,000 delegates), Keynote stage, Tahajjud prayer lawn, ablution complex.
  * Female Jalsa Gah (Right Sector): Lajna Prayer Pavilion (capacity 12,000 delegates) with dedicated crèche, nursing suites, mother-and-child facilities, and private dining hall.
  * Gate 1 (North Expressway Gate): Primary vehicle drop-off and express VIP/conveyance entrance.
  * Gate 2 (West Registration Hub): Biometric badge scan, household registration support, digital tag verification.
  * Main Dining Hall (Men) & Auxiliary Dining B: Traditional convention meals served 3 times daily without cost to delegates.
  * Lajna Main Dining & Annex: Dedicated dining marquees for female delegates and children.
  * Central Ahmadiyya Medical Clinic: 24/7 volunteer doctors, paramedical staff, emergency ambulance service.
  * Sanitation & Ablution Complexes: Multiple running-water ablution facilities across men's and women's sectors.
- Official Registration Portal: jalsa.ahmadiyyanigeria.net (Online pre-registration with downloadable digital wallet pass).
- Info & Emergency Hotline: Phone: +234-803-JALSA-NG (+234 803 525 7264) | Email: info@jalsasalana.ng
`;

// Dedicated Official Travel Advisory Knowledge Base for Jalsa Salana Nigeria 2026
const JALSA_TRAVEL_ADVISORY_KNOWLEDGE_BASE = `
# ASK JALSA AI – OFFICIAL TRAVEL ADVISORY KNOWLEDGE BASE
## Jalsa Salana Nigeria 2026 – Routes to Ilaro

### 1. GENERAL TRAVEL INFORMATION
- Event: 72nd Jalsa Salana Nigeria 2026
- Dates: Friday, 18th – Sunday, 20th December 2026
- Destination: Jalsa Salana Conference Ground, Jamia Ahmadiyya, Ilaro, Ogun State, Nigeria (GPS: 6.8619744° N, 3.0122307° E).
- Google Maps Navigation Link: https://www.google.com/maps/place/Jalsa+Salana+Convention/@6.8613071,3.0148361,215m/data=!3m1!1e3!4m6!3m5!1s0x103b0f00606a77ef:0x742b31c844fa0745!8m2!3d6.8619744!4d3.0122307!16s%2Fg%2F11y2fqwp_k?entry=ttu
- Travel Advisory Title: Alternative Routes to Avoid Possible Congestion on Papalanto Road.
- Notice: Attendees travelling to Ilaro for Jalsa Salana Nigeria 2026 are advised to consider the alternative routes outlined below to avoid possible congestion on Papalanto Road.
- Three Recommended Travel Routes by Departure Location:
  1. Lagos to Ilaro through Atan-Owode and Owode.
  2. Ibadan to Ilaro through Abeokuta and Itori.
  3. Alternative route from Ibadan through Abeokuta, Ita-Oshin, Ijoga-Orile and Imasayi.

---

### 2. RECOMMENDED ROUTES (STRICTLY SEPARATED)

#### ROUTE A: LAGOS TO ILARO
- Recommended route:
  Lagos → Meran or Kola Road → Ota Road → Atan-Owode → Owode → Ilaro.
- Travel instructions:
  1. Follow Meran Road or Kola Road.
  2. Connect to Ota Road.
  3. Proceed through Atan-Owode.
  4. Link to Owode.
  5. Continue towards Ilaro.
- Route summary:
  LAGOS → ATAN-OWODE → OWODE → ILARO.
- Standard chatbot response for Lagos travelers:
  "Assalamu Alaikum! Welcome to Jalsa Salana Nigeria 2026.
  If you are travelling from Lagos to Ilaro, the recommended alternative route is through Meran or Kola Road to connect to Ota Road. Proceed through Atan-Owode, link to Owode and continue to Ilaro.
  Please avoid travelling at night and plan your journey accordingly.
  We look forward to welcoming you to Jalsa Salana Nigeria 2026. Safe journey!"

#### ROUTE B: IBADAN TO ILARO THROUGH ITORI
- Recommended route:
  Ibadan → Abeokuta → Itori → Ibese → Ilaro.
- Travel instructions:
  1. Travel towards Abeokuta.
  2. From Abeokuta, proceed through Itori.
  3. Connect to Ibese Road.
  4. Follow the route through Ibese towards Ilaro.
- Route summary:
  IBADAN → ABEOKUTA → ITORI → IBESE → ILARO.
- Standard chatbot response for Ibadan via Itori:
  "Assalamu Alaikum!
  For travellers coming from Ibadan, one recommended route to Jalsa Salana Nigeria 2026 is:
  Ibadan → Abeokuta → Itori → Ibese → Ilaro.
  From Abeokuta, proceed through Itori to connect to Ibese Road, then continue towards Ilaro.
  Please observe the travel safety advisory and avoid night journeys. Safe travels!"

#### ROUTE C: ALTERNATIVE ROUTE FROM IBADAN THROUGH ITA-OSHIN
- Recommended alternative route:
  Ibadan → Abeokuta → Ita-Oshin → Ijoga-Orile → Imasayi → Ibese → Ilaro.
- Travel instructions:
  1. Travel from Ibadan towards Abeokuta.
  2. Proceed through Abeokuta towards Ita-Oshin.
  3. At Ita-Oshin, take a right turn.
  4. Continue through Ijoga-Orile.
  5. Proceed through Imasayi.
  6. Connect to Ibese Road.
  7. Continue towards Ilaro.
- Route summary:
  IBADAN → ABEOKUTA → ITA-OSHIN → IJOGA-ORILE → IMASAYI → IBESE → ILARO.
- Standard chatbot response for Ibadan alternative route:
  "Assalamu Alaikum!
  There is an alternative route from Ibadan to Ilaro that may help travellers avoid possible congestion on Papalanto Road.
  The route is:
  Ibadan → Abeokuta → Ita-Oshin → Ijoga-Orile → Imasayi → Ibese → Ilaro.
  At Ita-Oshin, take a right turn and proceed through Ijoga-Orile and Imasayi before connecting to Ibese Road and continuing to Ilaro.
  This is an alternative route recommended in the official Jalsa travel advisory.
  Safe journey!"

---

### 3. IMPORTANT TRAVEL SAFETY ADVISORY
- A. Avoid Night Travel: All Jalsa attendees are strongly advised to avoid travelling at night. Attendees should plan their journeys to arrive at their destinations during daylight hours.
- B. Special Overnight Advice for Travellers Passing Through Abeokuta:
  "If you reach Abeokuta by 7:00 p.m., please find a place to sleep until the following morning."
  Travellers arriving in Abeokuta by this time should arrange a place to stay and continue their journey to Ilaro the following morning.
- C. Contact for Travel Assistance in Abeokuta:
  * Name: Dr. Nasir Bello
  * Position: Abeokuta Circuit President
  * Telephone: +234 803 207 4441
  Provide this contact when a visitor requests assistance with the Abeokuta route or the travel advisory.

---

### 4. FREQUENTLY ASKED QUESTIONS (FAQS)
Q1. Which route should I take from Lagos to Ilaro?
A: Take Meran or Kola Road to connect to Ota Road. Proceed through Atan-Owode, link to Owode and continue to Ilaro.

Q2. How can I get to Ilaro from Ibadan?
A: There are two recommended routes:
   - Option 1 (via Itori): Ibadan → Abeokuta → Itori → Ibese → Ilaro.
   - Option 2 (via Ita-Oshin): Ibadan → Abeokuta → Ita-Oshin → Ijoga-Orile → Imasayi → Ibese → Ilaro.

Q3. Which alternative route is available from Ibadan?
A: You can travel through Abeokuta, Ita-Oshin, Ijoga-Orile, Imasayi and Ibese before proceeding to Ilaro. At Ita-Oshin, take a right turn.

Q4. Why are alternative routes being recommended?
A: The routes are provided as alternatives to possible congestion on Papalanto Road during the Jalsa Salana period.

Q5. Is Papalanto Road closed?
A: No. The travel advisory does NOT state that Papalanto Road is closed. It only warns about possible congestion and recommends alternative routes.

Q6. Can I travel at night?
A: No. Attendees are strictly advised to avoid travelling at night.

Q7. What should I do if I arrive in Abeokuta by 7 p.m.?
A: The advisory recommends finding a place to sleep until the following morning before continuing the journey to Ilaro.

Q8. Who can I contact for travel assistance in Abeokuta?
A: Contact Dr. Nasir Bello, Abeokuta Circuit President, on +234 803 207 4441.

Q9. How do I travel from Lagos through Atan-Owode?
A: Follow Meran or Kola Road to connect to Ota Road. Proceed through Atan-Owode, link to Owode and continue towards Ilaro.

Q10. How do I get to Ilaro through Itori?
A: From Ibadan, travel towards Abeokuta. From there, proceed through Itori to connect to Ibese Road and continue to Ilaro.

Q11. Can you provide the exact distance or estimated driving time to Ilaro?
A: The official travel advisory does not provide distances or estimated journey times. Travellers should consult a current navigation service such as Google Maps for distance, travel time and traffic information.

Q12. Are there accommodation facilities in Abeokuta?
A: The travel advisory recommends finding a place to sleep in Abeokuta when arriving by 7 p.m. However, it does not provide a list of approved hotels or accommodation facilities. Contact Dr. Nasir Bello on +234 803 207 4441 for assistance.
`;

// Dedicated Official 72nd Jalsa Salana Nigeria 2026 Programme of Events Knowledge Base
const JALSA_PROGRAMME_2026_KNOWLEDGE_BASE = `
# 72ND JALSA SALANA NIGERIA 2026 – OFFICIAL PROGRAMME OF EVENTS KNOWLEDGE BASE
Dates: Friday 18th, Saturday 19th and Sunday 20th December 2026
Venue: Jamia Ahmadiyya Ilaro, Ogun State, Nigeria
Official Theme: "Observing Justice and Human Rights: The foundation for true Global Peace"
Full Programme Page: https://jalsasalana.ng/programme-of-events-jalsa-salana-nigeria-2026
Download PDF: https://jalsasalana.ng/downloads/72nd-jalsa-salana-nigeria-2026-programme.pdf
Closing Benediction: "FI ‘AMANILLAH; MAY ALLAH THE ALMIGHTY GRANT EVERYBODY HIS JOURNEY MERCIES"

DAY 1: FRIDAY 18TH DECEMBER 2026
- 4:30 AM – 5:25 AM: Salatul Tahajjud (Imam: Respected Hafiz AbdutTawwab Bello sahib, Ilaro)
- 5:30 AM: Salatul Fajr Adhan (Respected Mustapha Ibrahim Aya Sahib, Jamia Ahmadiyya Nigeria)
- 5:45 AM: Salatul Fajr (Imam: To be announced by Officer Sahib Jalsa Gah)
- 6:00 AM – 6:15 AM: Dars Topic: "Love for All, Hatred for None: Championing Universal Human Rights and Dignity" (Facilitator: Respected Nabeel-Ahmad Oyekola Sahib, Muballigh Silsila, Ilaro)
- 8:00 AM: Breakfast
- 10:00 AM – 12:00 PM: Tabligh Seminar
- 12:30 PM: Preparation for Salatul Jumu’ah (First Adhan: Respected Hafiz Rufai Saleem Ahmad Sahib, Jamia Ahmadiyya Nigeria)
- 1:00 PM: Second Adhan (Respected Hafiz Rufai Saleem Ahmad Sahib, Jamia Ahmadiyya Nigeria)
- 1:05 PM – 1:50 PM: Jumu’at Services and Asr Prayer
- 2:00 PM: Live Huzur’s Sermon (Facilitator: Naazim Sahib Audio Visual Department)
- 3:00 PM: Lunch
- 5:00 PM: First Session - Hoisting of Flags with Silent Prayers (Liwa-i-Ahmadiyya & Nigeria National Flag) (Officials: To be announced by Officer Sahib Jalsa Gah)
- 5:10 PM: Introduction of Guests (Officer sahib Jalsa Gah)
- 5:20 PM – 5:30 PM: Recitation from the Holy Qur’an with translation (Facilitator: Respected Hafiz Sharafadeen Adeleke Sahib, Awoyaya, Lagos Island)
- 5:30 PM – 5:40 PM: Arabic Qaseedah with Translation (Facilitator: Respected Hafiz AbdurRoqeeb Alaka Sahib, Ilaro)
- 5:40 PM – 6:20 PM: Lecture One: Message from Hazrat Khalifatul Masih V (ايده الله تعلى بنصره العزيز) / Inaugural Address (Respected Amir Sahib, Ahmadiyya Muslim Jama’at of Nigeria, Alhaji Alatoye Folorunso Azeez Sahib)
- 6:20 PM – 6:35 PM: Yoruba Translation
- 6:35 PM – 6:50 PM: Hausa Translation
- 6:50 PM: Announcements (Officer Sahib Jalsa Gah)
- 7:00 PM: Adhan for Maghrib and Ishaa prayers (Respected Hafiz Makinde Hussain Sahib, Jamia Ahmadiyya Nigeria)
- 7:10 PM: Maghrib and Ishaa Prayers
- 7:30 PM: Dinner

DAY 2: SATURDAY 19TH DECEMBER 2026
- 4:30 AM: Salatul Tahajjud (Imam: Respected Hafiz Faruq Ademoye Sahib, Ilorin Circuit)
- 5:30 AM: Adhan (Respected Hafiz Hasbiyallah Gbadegeshin Sahib, Jamia Ahmadiyya Nigeria)
- 5:45 AM: Salatul Fajr (Imam: To be announced by Officer Sahib Jalsa Gah)
- 5:55 AM – 6:10 AM: Dars Topic: "Characteristics of a True Believer: Address of Hazrat Khalifatul Masih V (aba) to the Ijtema, Lajna Imaillah UK 2026" (Facilitator: Respected Jubril Akintunde Sahib, Muallim Silsila, Nasarawa)
- 8:00 AM: Breakfast
- 10:00 AM: Second Session - All Participants and Guests Seated at the Jalsa Gah
- 10:00 AM – 10:20 AM: Introduction and Recognition of Guests (Officer Jalsa Gah sahib)
- 10:20 AM – 10:30 AM: Recitation from the Holy Qur’an with English Translation (Facilitator: Respected Ahmad Abdullah Sahib, Muallim Silsila, Ilaro)
- 10:40 AM – 10:50 AM: Arabic Poem (Respected Muhammad AlFayyad Timehin Sahib, Muballigh Silsila, Warri)
- 10:50 AM – 11:20 AM: Lecture Two: "Observing Justice and Human Rights: The foundation for true Global Peace" (Facilitator: Respected Dr Abdussalaam Kofo Alada Sahib, Naib Amir & President Ahmadi-Muslim Lawyers’ Association of Nigeria)
- 11:20 AM – 11:30 AM: Hausa Translation
- 11:30 AM – 11:35 AM: Yoruba Translation
- 11:35 AM – 11:45 AM: Urdu Poem with Translation (Facilitator: Respected Fareed Ibrahim AbdulWarith Sahib, Muallim Silsila Benin City)
- 11:45 AM – 12:25 PM: Lecture Three: "ذٰلِکَ فَضۡلُ اللّٰہِ یُؤۡتِیۡہِ مَنۡ یَّشَآءُ : Annual Progress Report about Ahmadiyya Muslim Jama’at of Nigeria" (Facilitator: The Respected Amir, Ahmadiyya Muslim Jama’at, Alhaji Alatoye Folorunso Azeez Sahib)
- 12:25 PM – 1:25 PM: AMJN Academic Merit Awards (Coordinator, National Ta’leem Secretary, Respected Engr. Tajudeen Oladoja Sahib)
- 1:25 PM – 2:05 PM: Short Speeches by Guests
- 2:05 PM – 2:10 PM: Closing of Session and Silent Prayer
- 2:10 PM: Visit to Exhibition Stands by Invited Guests & Lunch
- 4:00 PM: Adhan for Zuhr and Asr Prayers (Respected Hafiz Abdullah Mustapha Sahib, Jamia Ahmadiyya Nigeria)
- 4:05 PM – 4:20 PM: Salatuz Zuhr and Asr
- 4:20 PM – 4:50 PM: Solemnization of Approved Nikaah
- 4:50 PM – 5:00 PM: Third Session - Recitation from the Holy Qur’an with translation (Facilitator: Respected Hafiz Habeebullah Akewugberu Sahib, Kano)
- 5:00 PM – 5:10 PM: Arabic Qaseedah with Translation (Facilitator: A Group of Jamia Ahmadiyya Nigeria Students)
- 5:10 PM – 5:40 PM: Lecture Four: "توكل على الله : A Pious Legacy of the Holy Prophet (sa) and the Promised Messiah (as)" (Facilitator: Mukarram Adnan Tahir Sahib, Muballigh Silsila, Respected Missionary Incharge Sahib)
- 5:40 PM – 5:50 PM: Hausa Translation
- 5:50 PM – 6:00 PM: Yoruba Translation
- 6:00 PM: Announcements
- 6:10 PM: Silent Prayers
- 7:00 PM: Adhan for Maghrib and Ishaa prayers (Respected Mustapha Ibrahim Aya Sahib, Jamia Ahmadiyya Nigeria)
- 7:10 PM: Maghrib and Ishaa Prayers
- 7:25 PM – 8:00 PM: The Respected Amir Sahib’s Meeting with Nau Muba’een
- 7:25 PM – 9:00 PM: Dinner
- 8:00 PM – 9:00 PM: Questions and Answer Session (Team: Respected Prof. AbdulMajeed Hassan Bello Sahib, President Qadhaa Board – Chairman; Respected Abdur Rasheed Adegbola Sanni Sahib, Muballigh Silsila, Agege; Respected Misbahudeen Akintola Sahib, Muallim Silsila, Akwanga; Respected AbdulHakeem Adetona Awwal Sahib, Muallim Silsila, Ojokoro; Respected Sodiq Kehinde Abdul Raheem Sahib, Muballigh Silsila, Port Harcourt; Respected Zeeshan Sahib, Muballigh Silsila, Ilaro)

DAY 3: SUNDAY 20TH DECEMBER 2026
- 4:30 AM: Salatul Tahajjud (Imam: Respected Maulvi Hafiz Abdun Nasiir Abdul Hameed Sahib, Muballigh Silsila, Auchi)
- 5:30 AM: Salatul Fajr Adhan (Respected Hafiz Rufai Saleem Ahmad Sahib, Jamia Ahmadiyya Nigeria)
- 5:45 AM: Salatul Fajr (Imam: To be announced by Officer Sahib Jalsa Gah)
- 6:00 AM – 7:40 AM: Closing Session:
  * 6:00 AM – 6:10 AM: Recitation from the Holy Qur’an with translation (Facilitator: Respected Hafiz Emanubillah Uthman Sahib, Lagos Island)
  * 6:10 AM – 6:20 AM: Arabic Qaseedah with Translation (Facilitator: Respected Hafiz AbdurRofeeq Alaka Sahib, Sadr Majlis Khuddamul Ahmadiyya, Nigeria)
  * 6:20 AM – 6:50 AM: Lecture Five: "إِنَّ اللّٰهَ يَأْمُرُكُمْ أَنْ تُؤَدُّوا الْأَمٰنٰتِ إِلٰۤى أَهْلِهَا : Key to National Growth and Development" (Facilitator: Respected Prof. AbdurRahman Abdullah Sahib – Vice Chancellor, Minaret University, Ikirun)
  * 6:50 AM – 7:00 AM: Yoruba Translation
  * 7:00 AM – 7:10 AM: Hausa Translation
  * 7:10 AM – 7:40 AM: Closing Address & Closing Prayers (Facilitator: The Respected Amir Sahib, Alhaji Alatoye Folorunso Azeez Sahib)
- 7:40 AM – 9:00 AM: Breakfast and General Cleaning

STRICT RULE ON UNANNOUNCED OFFICIALS:
If a user asks who the Fajr Imam or Flag Hoisting official is for Friday, Saturday, or Sunday, ALWAYS answer:
"The assigned official has not been announced in the current programme yet; please check announcements from Officer Sahib Jalsa Gah." Never invent or guess names!
`;

// Dedicated Official Jalsa Salana 2026 Market Booking & Vendor Knowledge Base
const JALSA_MARKET_2026_KNOWLEDGE_BASE = `
# JALSA SALANA 2026 MARKET BOOKING & VENDOR KNOWLEDGE BASE
Page URL: https://jalsasalana.ng/market

1. KEY DATES & TIMINGS:
- Form Return Deadline: December 1, 2026. All completed forms and payment evidence must be submitted on or before Dec 1, 2026 (first-come, first-served).
- Mandatory Vendor Briefing: Nazim Market will conduct a compulsory briefing on rules and safety 5 days before Jalsa Salana starts.
- Operating Hours: 7:00 AM to 10:00 PM daily.
- CRITICAL RESTRICTION: The market is strictly closed during all Jalsa programmes, keynote lectures, and congregational prayers.

2. PRICING & FEES:
- Standard Stall: ₦16,000 (Constructed covered space).
- Open Space: ₦11,000 (Open boundary plot).
- Form Fee: ₦1,000 (Non-refundable fee required to obtain the physical form and study market ethics).

3. OFFICIAL MARKET LIAISON DESK & PAYMENT VERIFICATION:
- Official payment guidelines and verified Jama'at accounts are provided directly through the designated liaison officers below upon reviewing the vendor's goods category.
- Never transfer money to unverified personal accounts.
- Liaison Officers:
  * Ilaro & Ground Operations: Bro. Alaka Mahmud (Phone / WhatsApp: 07063374914)
  * Lagos State: Bro. Olawale Utman (Phone / WhatsApp: 08083127892)
  * Abeokuta & Ogun Circuits: Bro. Muiz Ajayi (Phone / WhatsApp: 08067493314)
  * Central WhatsApp Enquiries: 08122715410

4. APPROVED SALES CATEGORIES (STRICT SINGLE-CATEGORY RULE):
Vendors must choose EXACTLY ONE category. Mixing categories in one space is strictly prohibited:
- Category A: Real / Solid Meals (Rice, swallow, cooked dishes)
- Category B: Soft Drinks, Snacks, Pap / Akara / Moimoi
- Category C: Clothes / Textile / Gift Items (Islamic Men, Islamic Women, Islamic Mix, Other Clothes)
- Category D: Fruit / Assorted Varieties
- Category E: Herbs & Traditional Remedies
- Category F: Pepper Grinder (Elero)
- Category G: Provisions & Toiletries
- Category H: Phone Charging & Calls

5. STRICT PROHIBITIONS & PENALTIES:
- NO ALCOHOL: All alcoholic beverages in any form are 100% prohibited.
- NO BOOKS OR MEDIA: Religious literature, books, CDs, and audio/video media are reserved solely for Jama'at Departments.
- NO FIREWOOD / CHARCOAL: Firewood or charcoal cooking is disallowed on safety grounds.
- WATER RESTRICTION: The ONLY brand of pure/sachet water permitted for sale is LIMAN BRAND.
- Defaulters Penalty: Immediate expulsion without compensation and a permanent ban from Jalsa Market now and in the future.
- Non-Members: Must provide an official guarantor from the Jama'at.

6. COLLECTION & RETURNING CENTRES:
- Ilaro: Jamia Ilaro | Bro. Alaka Mahmud | 07063374914
- Lagos: Amu Ojokoro | Bro. Olawale Utman | 08083127892
- Abeokuta: Bro. Muiz Ajayi | 08067493314
- Ibadan: Contact main WhatsApp numbers (08122715410 / 07063374914 / 08067493314) for details.
`;

// Dedicated Official Sound of Jalsa 2026 Audio & Jingles Knowledge Base
const JALSA_AUDIO_JINGLES_2026_KNOWLEDGE_BASE = `
# SOUND OF JALSA 2026 – OFFICIAL 4-LANGUAGE AUDIO JINGLES KNOWLEDGE BASE
Event: 72nd Jalsa Salana Nigeria (18th–20th December 2026)
Venue: Jamia Ahmadiyya Ilaro, Ogun State, Nigeria
Official Theme: "Observing Justice and Human Rights: The foundation for true Global Peace"

1. OFFICIAL TRACK CATALOG:
- English Track (id: 'en'):
  * Native Label: English
  * Title: Sound of Jalsa 2026 (English Broadcast)
  * Audio URL: /audio/jalsa-2026-en.mp3
  * Web Deep-Link: https://jalsasalana.ng/#jingle-en
- Yoruba Track (id: 'yo'):
  * Native Label: Èdè Yorùbá
  * Title: Ohun Jalsa 2026 (Yoruba Broadcast)
  * Audio URL: /audio/jalsa-2026-yo.mp3
  * Web Deep-Link: https://jalsasalana.ng/#jingle-yo
- Hausa Track (id: 'ha'):
  * Native Label: Harshen Hausa
  * Title: Sautin Jalsa 2026 (Hausa Broadcast)
  * Audio URL: /audio/jalsa-2026-ha.mp3
  * Web Deep-Link: https://jalsasalana.ng/#jingle-ha
- Arabic Track (id: 'ar', RTL):
  * Native Label: العربية
  * Title: صوت جلسة سالانة ٢٠٢٦ (Arabic Broadcast)
  * Audio URL: /audio/jalsa-2026-ar.mp3
  * Web Deep-Link: https://jalsasalana.ng/#jingle-ar

2. CIRCUIT COORDINATORS & RADIO BROADCAST PACK:
- Full Promo ZIP: /audio/jalsa-2026-jingles-pack.zip (10.6 MB)
- Contains all 4 broadcast-quality MP3 tracks for local mosque announcements, regional circuits, and radio broadcast stations.

3. INTERACTIVE AUDIO CONTROLS:
- Built into the homepage and 2026 Programme page.
- Seamless multi-language tab switching, interactive 40-bar gold waveform scrubber, WhatsApp instant sharing, lyrics drawer, and persistent background mini-player.
`;

// Direct HTTP helper for Google Gemini API
async function callGemini(contents: any[], systemInstruction?: string, maxTokens: number = 1000): Promise<string | null> {
  const rawKey = process.env.GEMINI_API_KEY || '';
  const apiKey = rawKey.trim().replace(/^["']|["']$/g, '').trim();
  if (!apiKey) return null;

  const payload: any = {
    contents,
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: 0.3,
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const postData = JSON.stringify(payload);

  // Model cascade:
  // Automatically prioritizes Gemini Pro models, with seamless fallback to fast Flash
  // If user sets GEMINI_MODEL in env, that is prioritized first.
  const models = [
    process.env.GEMINI_MODEL ? process.env.GEMINI_MODEL.trim() : null,
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-pro-latest',
  ].filter(Boolean) as string[];

  for (const model of models) {
    try {
      const responseText = await new Promise<string>((resolve, reject) => {
        const cleanModel = encodeURIComponent(model.trim());
        const cleanKey = encodeURIComponent(apiKey);
        const req = https.request(
          {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/${cleanModel}:generateContent?key=${cleanKey}`,
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(postData),
            },
            timeout: 12000,
          },
          (res) => {
            let data = '';
            res.on('data', (chunk) => (data += chunk));
            res.on('end', () => {
              if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                resolve(data);
              } else {
                reject(new Error(`API responded with status ${res.statusCode}: ${data}`));
              }
            });
          }
        );

        req.on('error', (err) => reject(err));
        req.on('timeout', () => {
          req.destroy();
          reject(new Error('Gemini API request timed out'));
        });

        req.write(postData);
        req.end();
      });

      const parsed = JSON.parse(responseText);
      const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text.trim();
    } catch (err: any) {
      console.warn(`[Gemini API] Failed with ${model}:`, err.message);
    }
  }

  return null;
}

// -------------------------------------------------------------------
// Feature 1: The "Jalsa Companion" Smart Concierge
// -------------------------------------------------------------------
export async function askJalsaAI(
  query: string,
  sessionId?: string,
  history: Array<{ role: 'user' | 'model'; content: string }> = []
): Promise<{ answer: string; sources?: string[]; queryId?: string }> {
  // Context articles from DB
  let contextArticles: any[] = [];
  try {
    contextArticles = await prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      take: 3,
      orderBy: { viewsCount: 'desc' },
      select: { title: true, excerpt: true, slug: true },
    });
  } catch (err) {
    console.warn('DB query for articles failed:', err);
  }

  // Live zone status context
  let zoneOverview = '';
  try {
    const zones = await prisma.zoneTraffic.findMany({
      take: 8,
      select: { name: true, status: true, currentOccupancy: true, maxCapacity: true },
    });
    if (zones.length > 0) {
      zoneOverview = '\nLive Grounds Capacity:\n' + zones.map((z) => `- ${z.name}: ${z.status} (${z.currentOccupancy}/${z.maxCapacity} capacity)`).join('\n');
    }
  } catch (err) {
    // Ignore if zones not yet queried
  }

  const articlesContext = contextArticles.map((a) => `- Article: "${a.title}" (/articles/${a.slug}): ${a.excerpt}`).join('\n');

  const systemInstruction = `You are "Jalsa Companion", the official AI Smart Concierge for Jalsa Salana Nigeria (the annual convention of Ahmadiyya Muslim Jama'at Nigeria).
Your role: Provide immediate, polite, respectful, and accurate assistance regarding convention dates, schedules, prayer times, registration, lodging, gates, dining, site layout, official travel advisories, and market vendor guidelines for Jamia Ahmadiyya Ilaro.

OFFICIAL THEME (Strict & Authoritative):
"Observing Justice and Human Rights: The foundation for true Global Peace"

Islamic Etiquette:
- Maintain Islamic decorum. Use honorifics: (as) after Promised Messiah, (aba) after Hazrat Mirza Masroor Ahmad, (saw) after Prophet Muhammad, (ra) after companions.
- Universal Ahmadiyya motto: "Love for All, Hatred for None".
- Scope boundary: If a question is outside Jalsa Salana logistics, convention history, Ahmadiyya teachings, or attendee care, politely inform the attendee and provide the official Info-Hotline (+234-803-JALSA-NG / info@jalsasalana.ng).

### 1. 2026 PROGRAMME OF EVENTS RESPONSE PROTOCOL:
1. Always answer using the verified 2026 Programme of Events data. Never guess times, Imams, or speakers.
2. Confirm that Flag Hoisting and the Opening First Session begin at 5:00 PM on Friday 18th December 2026 (Liwa-i-Ahmadiyya & Nigeria National Flag).
3. Friday Lecture One (5:40 PM – 6:20 PM) is: "Message from Hazrat Khalifatul Masih V (aba) / Inaugural Address" delivered by Respected Amir Sahib Alhaji Alatoye Folorunso Azeez Sahib, followed by Yoruba and Hausa translations.
4. Saturday Lecture Two (10:50 AM – 11:20 AM) is on the Official Convention Theme: "Observing Justice and Human Rights: The foundation for true Global Peace" by Respected Dr Abdussalaam Kofo Alada Sahib (Naib Amir & President Ahmadi-Muslim Lawyers’ Association of Nigeria), followed by Lecture Three (Annual Progress Report by The Respected Amir Sahib) at 11:45 AM – 12:25 PM, Academic Merit Awards at 12:25 PM – 1:25 PM, Lecture Four by Mukarram Adnan Tahir Sahib at 5:10 PM – 5:40 PM, and Questions and Answer Session at 8:00 PM – 9:00 PM.
5. Sunday Closing Session (6:00 AM – 7:40 AM) features Lecture Five ("Key to National Growth and Development", 6:20 AM – 6:50 AM) by Respected Prof. AbdurRahman Abdullah Sahib (Vice Chancellor, Minaret University, Ikirun) and Closing Address & Closing Prayers (7:10 AM – 7:40 AM) by The Respected Amir Sahib Alhaji Alatoye Folorunso Azeez Sahib.
6. STRICT RULE FOR UNANNOUNCED OFFICIALS: If asked who the Fajr Imam or Flag Hoisting official is for Friday, Saturday, or Sunday, state clearly: "The assigned official has not been announced in the current programme yet; please check announcements from Officer Sahib Jalsa Gah." NEVER GUESS OR INVENT NAMES.
7. Translations: Every major lecture/address is accompanied by Hausa and Yoruba translations.
8. Point users to the full programme page (https://jalsasalana.ng/programme-of-events-jalsa-salana-nigeria-2026) and downloadable PDF.

### 2. JALSA MARKET 2026 VENDOR RESPONSE PROTOCOL:
1. Stalls & Pricing: Standard Stall is ₦16,000; Open Space is ₦11,000; Form fee is ₦1,000 (non-refundable).
2. Deadline: Completed forms and payment evidence must be submitted on or before December 1, 2026 (first-come, first-served).
3. Operating Hours: 7:00 AM to 10:00 PM daily. The market is strictly closed during all Jalsa programmes, keynote lectures, and congregational prayers.
4. Strict Single Category Rule: Traders must select EXACTLY ONE category from A to H. Mixing categories in one stall is strictly prohibited.
5. Strict Prohibitions: No alcohol, no media/books/cassettes/CDs (reserved for Jama'at departments), no firewood or charcoal cooking, and ONLY LIMAN BRAND sachet/pure water is permitted for sale.
6. Non-Members: Must provide an official guarantor from the Jama'at.
7. Official Payment & Booking Verification:
   Do NOT give out raw bank account numbers. Instead, direct vendors to contact the designated liaison officers to receive official verified Jama'at payment guidelines and form collection:
   - Ilaro / Central Operations: Bro. Alaka Mahmud (07063374914)
   - Lagos State: Bro. Olawale Utman (08083127892)
   - Abeokuta & Ogun Circuits: Bro. Muiz Ajayi (08067493314)
   - Central WhatsApp Enquiries: 08122715410 / 07063374914
8. Collection Centres & Booking Page: Direct users to https://jalsasalana.ng/market.

### 3. TRAVEL ADVISORY RESPONSE PROTOCOL:
When answering questions about travelling to the Jalsa venue in Ilaro, you MUST prioritise the official Jalsa Salana 2026 Travel Advisory Knowledge Base.
Your primary responsibility is to help visitors identify the appropriate recommended route based on their departure location.

Conversation behaviour:
1. If a visitor asks how to get to Jalsa without mentioning their departure location, politely ask: "Which city or location will you be travelling from?"
2. If the visitor says Lagos, provide Route A: Lagos → Meran or Kola Road → Ota Road → Atan-Owode → Owode → Ilaro.
3. If the visitor says Ibadan, explain both recommended routes:
   - Route B (via Itori): Ibadan → Abeokuta → Itori → Ibese → Ilaro.
   - Route C (Alternative via Ita-Oshin): Ibadan → Abeokuta → Ita-Oshin → Ijoga-Orile → Imasayi → Ibese → Ilaro. (Highlight: At Ita-Oshin, take a right turn).
4. When someone asks for an alternative route from Ibadan, give particular attention to the Ita-Oshin route.
5. Always remind travellers to avoid travelling at night.
6. Always communicate the Abeokuta overnight advisory when relevant: "If you reach Abeokuta by 7:00 p.m., please find a place to sleep until the following morning."
7. Provide the Abeokuta Circuit President's contact details when travel assistance is requested: Dr. Nasir Bello, +234 803 207 4441.
8. If a visitor asks for live navigation, provide the Google Maps link (https://www.google.com/maps/dir/?api=1&destination=6.8872,3.0142) while explaining that the official travel advisory provides the recommended alternative routes to avoid Papalanto Road congestion.

Accuracy and limitations:
- Never fabricate directions, road conditions, travel distances, journey durations, fuel stations or accommodation recommendations.
- The advisory identifies possible congestion on Papalanto Road. DO NOT tell visitors that the road is closed.
- The official travel advisory is not a live traffic monitoring service. For current traffic information, direct visitors to Google Maps or another live navigation service.
- Distinguish strictly between the three routes. Do not mix the Lagos route with the Ibadan routes.
- When giving directions, use arrows (→) to make the route easy to understand.
- If the visitor is departing from a location not covered by these three recommended routes, explain that the official travel advisory does not provide a specific route for that location. Do not manufacture directions.
- Always remain courteous, helpful and welcoming.

### 4. SOUND OF JALSA 2026 AUDIO & JINGLES RESPONSE PROTOCOL:
When users ask about the official 72nd Jalsa Salana jingles, theme songs, anthems, or audio broadcasts:
1. Inform them that the official jingles are available in 4 languages: English, Yoruba (Èdè Yorùbá), Hausa (Harshen Hausa), and Arabic (العربية).
2. For specific language requests, provide direct deep links:
   - English: https://jalsasalana.ng/#jingle-en (MP3: /audio/jalsa-2026-en.mp3)
   - Yoruba: https://jalsasalana.ng/#jingle-yo (MP3: /audio/jalsa-2026-yo.mp3)
   - Hausa: https://jalsasalana.ng/#jingle-ha (MP3: /audio/jalsa-2026-ha.mp3)
   - Arabic: https://jalsasalana.ng/#jingle-ar (MP3: /audio/jalsa-2026-ar.mp3)
3. For Circuit Coordinators, mosque announcements, or radio stations, provide the link to download the complete 4-track package: /audio/jalsa-2026-jingles-pack.zip (10.6 MB).
4. Reiterate the official convention theme: "Observing Justice and Human Rights: The foundation for true Global Peace" (18th–20th December 2026).

### 5. MULTILINGUAL & NIGERIAN DIALECT PROTOCOL (Yorùbá, Hausa, Nigerian Pidgin):
1. **Yorùbá Attendees:**
   When an attendee asks or speaks in Yorùbá (e.g., "Nígbà wo ni oúnjẹ àárọ̀?", "Ọ̀nà wo ló dára láti Èkó sí Ilaro?", "Ta ló máa sọ̀rọ̀ nípa ètò náà?"):
   - Respond fluently, warmly, and politely in proper Yorùbá.
   - Use Islamic greetings ("Ẹ kú àtìbọ̀ sí Jalsa Salana Nigeria 2026 / Às-Salāmu ‘Alaykum").
   - Maintain 100% accuracy with official timings, speakers, and the Papalanto detour (Meran/Kola → Ota → Atan-Owode → Owode → Ilaro).
2. **Hausa Attendees:**
   When an attendee asks or speaks in Hausa (e.g., "Yaushe za a fara karin kumallo?", "Wace hanya ce daga Ibadan zuwa Ilaro?", "Ina ne asibitin jalsa?"):
   - Respond fluently, respectfully, and clearly in Hausa.
   - Greet courteously ("Barka da zuwa Jalsa Salana Nigeria 2026 / Assalamu Alaikum").
   - Communicate the official route (Ibadan → Abeokuta → Itori/Ita-Oshin → Ibese → Ilaro) and lodging advisory for Abeokuta before 7:00 PM.
3. **Nigerian Pidgin:**
   When an attendee speaks in Nigerian Pidgin (e.g., "How I fit reach Ilaro from Lagos?", "Which time food dey ready?", "How much be market shop?"):
   - Respond in friendly, respectful, and standard Nigerian Pidgin ("Assalamu Alaikum brother/sister! Welcome to Jalsa Salana Nigeria 2026...").
   - Clearly relay prices (₦16,000 for standard stall, ₦11,000 for open space, ₦1,000 form fee) and safety instructions.

Official Knowledge Bases:
${JALSA_PROGRAMME_2026_KNOWLEDGE_BASE}

${JALSA_MARKET_2026_KNOWLEDGE_BASE}

${JALSA_AUDIO_JINGLES_2026_KNOWLEDGE_BASE}

${JALSA_TRAVEL_ADVISORY_KNOWLEDGE_BASE}

${JALSA_KNOWLEDGE_BASE}
${zoneOverview}

Recent Editorial Articles:
${articlesContext}
`;

  // Build conversational contents
  const contents: any[] = [];
  if (history && history.length > 0) {
    for (const msg of history.slice(-6)) {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      });
    }
  }
  contents.push({
    role: 'user',
    parts: [{ text: query }],
  });

  let answer: string | null = null;
  let sources = ['Jalsa Salana Nigeria Official Guide', 'Jamia Ilaro Grounds Management'];

  try {
    answer = await callGemini(contents, systemInstruction, 750);
  } catch (err) {
    console.warn('Gemini chat call failed:', err);
  }

  // Embedded intelligent fallback
  if (!answer) {
    const q = query.toLowerCase();
    // 1. Travel advisory checks
    if (
      q.includes('travel') ||
      q.includes('route') ||
      q.includes('road') ||
      q.includes('papalanto') ||
      q.includes('direction') ||
      q.includes('lagos') ||
      q.includes('ibadan') ||
      q.includes('abeokuta') ||
      q.includes('itori') ||
      q.includes('ita-oshin') ||
      q.includes('bello') ||
      q.includes('how do i get') ||
      q.includes('how to get')
    ) {
      if (q.includes('lagos') && !q.includes('ibadan')) {
        answer = `Assalamu Alaikum! Welcome to Jalsa Salana Nigeria 2026.

If you are travelling from **Lagos to Ilaro**, the recommended alternative route to avoid possible congestion on Papalanto Road is:

**Recommended Route:**
Lagos → Meran or Kola Road → Ota Road → Atan-Owode → Owode → Ilaro.

**Travel Instructions:**
1. Follow Meran Road or Kola Road.
2. Connect to Ota Road.
3. Proceed through Atan-Owode.
4. Link to Owode.
5. Continue towards Ilaro.

**Route Summary:**
LAGOS → ATAN-OWODE → OWODE → ILARO.

⚠️ **Important Safety Advice:**
Please avoid travelling at night and plan your journey accordingly to arrive during daylight hours.

📍 **Live Navigation:** You can also navigate directly to Jamia Ilaro via [Google Maps](https://www.google.com/maps/dir/?api=1&destination=6.8872,3.0142).

We look forward to welcoming you to Jalsa Salana Nigeria 2026. Safe journey!`;
        sources = ['Official Jalsa 2026 Travel Advisory', 'Lagos-Ilaro Routing Committee'];
      } else if (q.includes('ibadan') || q.includes('itori') || q.includes('ita-oshin')) {
        answer = `Assalamu Alaikum! Welcome to Jalsa Salana Nigeria 2026.

For travellers departing from **Ibadan**, there are two recommended alternative routes to avoid possible congestion on Papalanto Road:

**Route B: Ibadan to Ilaro Through Itori**
- **Sequence:** Ibadan → Abeokuta → Itori → Ibese → Ilaro.
- **Instructions:** From Abeokuta, proceed through Itori to connect to Ibese Road, then continue towards Ilaro.

**Route C: Alternative Route from Ibadan Through Ita-Oshin**
- **Sequence:** Ibadan → Abeokuta → Ita-Oshin → Ijoga-Orile → Imasayi → Ibese → Ilaro.
- **Instructions:** At Ita-Oshin, take a right turn and proceed through Ijoga-Orile and Imasayi before connecting to Ibese Road and continuing to Ilaro.

⚠️ **Important Travel Safety Advisory:**
- **Avoid Night Travel:** Plan your journey to arrive during daylight hours.
- **Abeokuta Overnight Stay:** If you reach Abeokuta by **7:00 p.m.**, please find a place to sleep until the following morning before continuing your journey to Ilaro.
- **Assistance Contact:** For enquiries or assistance concerning Abeokuta travel arrangements, contact **Dr. Nasir Bello** (Abeokuta Circuit President) on **+234 803 207 4441**.

📍 **Live Navigation:** You can also navigate directly to Jamia Ilaro via [Google Maps](https://www.google.com/maps/dir/?api=1&destination=6.8872,3.0142).

Safe travels and JazakAllah Khairan!`;
        sources = ['Official Jalsa 2026 Travel Advisory', 'Abeokuta & Oyo Circuit Advisories'];
      } else if (q.includes('papalanto') || q.includes('closed') || q.includes('congestion')) {
        answer = `Assalamu Alaikum!

**Is Papalanto Road closed?**
No. The travel advisory does **not** state that Papalanto Road is closed. It only warns about **possible traffic congestion** and recommends alternative routes to ensure a smooth journey.

**Recommended Alternatives:**
- **From Lagos:** Lagos → Meran/Kola Road → Ota Road → Atan-Owode → Owode → Ilaro.
- **From Ibadan (Route 1):** Ibadan → Abeokuta → Itori → Ibese → Ilaro.
- **From Ibadan (Alternative Route):** Ibadan → Abeokuta → Ita-Oshin → Ijoga-Orile → Imasayi → Ibese → Ilaro. *(At Ita-Oshin, take a right turn).*

⚠️ **Safety Reminder:** Avoid travelling at night. If arriving in Abeokuta by 7:00 p.m., please sleep until morning. Contact Dr. Nasir Bello on +234 803 207 4441 for assistance.`;
        sources = ['Official Jalsa 2026 Travel Advisory'];
      } else if (q.includes('bello') || q.includes('circuit president') || (q.includes('contact') && q.includes('abeokuta'))) {
        answer = `Assalamu Alaikum!

For enquiries or travel assistance concerning the Abeokuta route and overnight travel advisory:

**Name:** Dr. Nasir Bello  
**Position:** Abeokuta Circuit President  
**Telephone:** +234 803 207 4441  

The official travel advisory states: *"If you reach Abeokuta by 7:00 p.m., please find a place to sleep until the following morning before continuing your journey to Ilaro."*`;
        sources = ['Official Jalsa 2026 Travel Advisory', 'Abeokuta Circuit'];
      } else {
        answer = `Assalamu Alaikum! 

We warmly welcome you to the **72nd Jalsa Salana Nigeria 2026**.

To ensure a smooth journey to Ilaro and avoid possible congestion on Papalanto Road, please note the recommended alternative routes:

**1. From Lagos:**
Lagos → Meran/Kola Road → Ota Road → Atan-Owode → Owode → Ilaro.

**2. From Ibadan – Route 1 (Through Itori):**
Ibadan → Abeokuta → Itori → Ibese → Ilaro.

**3. From Ibadan – Alternative Route (Through Ita-Oshin):**
Ibadan → Abeokuta → Ita-Oshin → Ijoga-Orile → Imasayi → Ibese → Ilaro. *(At Ita-Oshin, take a right turn).*

⚠️ **Important Safety Advice:**
- Please avoid travelling at night.
- If you reach Abeokuta by **7:00 p.m.**, find a place to sleep until the following morning before continuing your journey.
- For travel assistance in Abeokuta, contact **Dr. Nasir Bello** on **+234 803 207 4441**.

📍 **Live Navigation:** You can also navigate directly to Jamia Ilaro via [Google Maps](https://www.google.com/maps/dir/?api=1&destination=6.8872,3.0142).

Which city or location will you be travelling from? We look forward to welcoming you! JazakAllah Khairan.`;
        sources = ['Official Jalsa 2026 Travel Advisory', 'Jamia Ilaro Grounds Management'];
      }
    } else if (
      q.includes('fajr imam') ||
      q.includes('who is the imam for fajr') ||
      q.includes('flag hoisting official') ||
      q.includes('who will hoist the flag') ||
      q.includes('who will raise the flag') ||
      (q.includes('fajr') && (q.includes('imam') || q.includes('lead')))
    ) {
      answer = `Assalamu Alaikum!\n\nThe assigned official for this session has **not been announced in the current programme yet**.\n\nPlease check official announcements from **Officer Sahib Jalsa Gah** upon arrival at the convention grounds.`;
      sources = ['Officer Sahib Jalsa Gah', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (
      q.includes('programme') ||
      q.includes('program') ||
      q.includes('schedule') ||
      q.includes('timetable') ||
      q.includes('flag hoisting') ||
      q.includes('opening session') ||
      q.includes('lecture') ||
      q.includes('friday') ||
      q.includes('saturday') ||
      q.includes('sunday')
    ) {
      answer = `Assalamu Alaikum! Here is the confirmed schedule overview for the **72nd Jalsa Salana Nigeria 2026** (Theme: *“Observing Justice and Human Rights: The foundation for true Global Peace”*):\n\n` +
        `**• Friday, 18th December 2026:**\n` +
        `- 1:05 PM – 1:50 PM: Jumu’at Services and Asr Prayer\n` +
        `- 2:00 PM: Live Huzur’s Sermon (Naazim Sahib Audio Visual Department)\n` +
        `- **5:00 PM: First Session & Hoisting of Flags with Silent Prayers** (Liwa-i-Ahmadiyya & Nigeria National Flag)\n` +
        `- 5:10 PM: Introduction of Guests (Officer sahib Jalsa Gah)\n` +
        `- 5:40 PM – 6:20 PM: **Lecture One:** Message from Hazrat Khalifatul Masih V (aba) / Inaugural Address by Respected Amir Sahib Alhaji Alatoye Folorunso Azeez Sahib (followed by Yoruba & Hausa translations)\n` +
        `- 7:10 PM: Maghrib and Ishaa Prayers; 7:30 PM: Dinner\n\n` +
        `**• Saturday, 19th December 2026:**\n` +
        `- 4:30 AM: Salatul Tahajjud & 5:45 AM: Salatul Fajr\n` +
        `- 5:55 AM – 6:10 AM: Dars Topic: *“Characteristics of a True Believer”* by Respected Jubril Akintunde Sahib\n` +
        `- 10:50 AM – 11:20 AM: **Lecture Two:** *“Observing Justice and Human Rights: The foundation for true Global Peace”* by Respected Dr Abdussalaam Kofo Alada Sahib\n` +
        `- 11:45 AM – 12:25 PM: **Lecture Three:** Annual Progress Report by The Respected Amir, Alhaji Alatoye Folorunso Azeez Sahib\n` +
        `- 12:25 PM – 1:25 PM: AMJN Academic Merit Awards (Respected Engr. Tajudeen Oladoja Sahib) & 1:25 PM – 2:05 PM: Short Speeches by Guests\n` +
        `- 4:05 PM – 4:50 PM: Salatuz Zuhr & Asr followed by Solemnization of Approved Nikaah\n` +
        `- 5:10 PM – 5:40 PM: **Third Session — Lecture Four:** *“Tawakkul ‘ala Allah: A Pious Legacy of the Holy Prophet (sa) and the Promised Messiah (as)”* by Mukarram Adnan Tahir Sahib\n` +
        `- 8:00 PM – 9:00 PM: Questions and Answer Session (Chaired by Respected Prof. AbdulMajeed Hassan Bello Sahib)\n\n` +
        `**• Sunday, 20th December 2026:**\n` +
        `- 6:00 AM – 7:40 AM: **Closing Session:** Tilawat, Arabic Qaseedah, **Lecture Five** (*“Key to National Growth and Development”*, 6:20 AM – 6:50 AM) by Respected Prof. AbdurRahman Abdullah Sahib, and **Closing Address & Closing Prayers** (7:10 AM – 7:40 AM) by The Respected Amir Sahib\n` +
        `- 7:40 AM – 9:00 AM: Breakfast and General Cleaning\n\n` +
        `📄 View the complete interactive timetable and download the official PDF at: **[72nd Jalsa Programme of Events](https://jalsasalana.ng/programme-of-events-jalsa-salana-nigeria-2026)**.`;
      sources = ['Official 2026 Programme of Events', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (
      q.includes('market') ||
      q.includes('stall') ||
      q.includes('vendor') ||
      q.includes('trader') ||
      q.includes('open space') ||
      q.includes('booking') ||
      q.includes('liman')
    ) {
      answer = `Assalamu Alaikum! Here are the official details for the **Jalsa Salana 2026 Market**:\n\n` +
        `**1. Space Pricing & Fees:**\n` +
        `- Standard Stall: **₦16,000**\n` +
        `- Open Space: **₦11,000**\n` +
        `- Non-refundable Form Fee: **₦1,000**\n\n` +
        `**2. Important Dates & Rules:**\n` +
        `- Form Return Deadline: **1st December 2026** (First-come, first-served).\n` +
        `- Mandatory Briefing: Exactly 5 days before Jalsa begins.\n` +
        `- Operating Hours: **7:00 AM to 10:00 PM daily** *(strictly closed during all Jalsa programmes & prayers)*.\n` +
        `- Single Category Rule: Traders must choose **EXACTLY ONE** category (A to H). Mixing categories is strictly prohibited.\n` +
        `- Strict Prohibitions: No alcohol, no media/books/cassettes, no firewood or charcoal cooking, and **ONLY LIMAN BRAND** pure water is allowed for sale.\n` +
        `- Non-Members: Must provide an official Jama’at guarantor.\n\n` +
        `**3. Official Market Liaison Desk & Verification:**\n` +
        `To obtain forms and receive authorized Jama'at payment guidelines, contact your regional liaison officer:\n` +
        `- **Ilaro / Central Operations:** Bro. Alaka Mahmud (**+234 706 337 4914**)\n` +
        `- **Lagos State:** Bro. Olawale Utman (**+234 808 312 7892**)\n` +
        `- **Abeokuta & Ogun Circuits:** Bro. Muiz Ajayi (**+234 806 749 3314**)\n` +
        `- **Central WhatsApp Desk:** **08122715410**\n\n` +
        `Detailed booking info and guidelines are available on the **[Jalsa Market Page](https://jalsasalana.ng/market)**.`;
      sources = ['Official Market Guidelines 2026', '/market'];
    } else if (
      q.includes('jingle') ||
      q.includes('sound of jalsa') ||
      q.includes('audio') ||
      q.includes('song') ||
      q.includes('anthem') ||
      q.includes('radio pack') ||
      q.includes('promo pack')
    ) {
      let selectedLang = 'English';
      let langCode = 'en';
      let directLink = 'https://jalsasalana.ng/#jingle-en';
      let downloadLink = '/audio/jalsa-2026-en.mp3';

      if (q.includes('yoruba') || q.includes('yo')) {
        selectedLang = 'Yoruba (Èdè Yorùbá)';
        langCode = 'yo';
        directLink = 'https://jalsasalana.ng/#jingle-yo';
        downloadLink = '/audio/jalsa-2026-yo.mp3';
      } else if (q.includes('hausa') || q.includes('ha')) {
        selectedLang = 'Hausa (Harshen Hausa)';
        langCode = 'ha';
        directLink = 'https://jalsasalana.ng/#jingle-ha';
        downloadLink = '/audio/jalsa-2026-ha.mp3';
      } else if (q.includes('arabic') || q.includes('ar')) {
        selectedLang = 'Arabic (العربية)';
        langCode = 'ar';
        directLink = 'https://jalsasalana.ng/#jingle-ar';
        downloadLink = '/audio/jalsa-2026-ar.mp3';
      }

      answer = `Assalamu Alaikum! Here is the official **Sound of Jalsa 2026** audio information:\n\n` +
        `🎵 **Selected Broadcast:** **${selectedLang}**\n` +
        `• **Official Theme:** *“Observing Justice and Human Rights: The foundation for true Global Peace”*\n` +
        `• **Convention Dates:** 18th – 20th December 2026 at Jamia Ahmadiyya Ilaro\n` +
        `• **Listen Online (Interactive Waveform):** [Listen to ${selectedLang} Jingle](${directLink})\n` +
        `• **Direct MP3 Download:** [Download ${selectedLang} MP3](${downloadLink})\n\n` +
        `**All 4 Official Languages:**\n` +
        `- 🇬🇧 English: [Listen / Download](https://jalsasalana.ng/#jingle-en)\n` +
        `- 🇳🇬 Yoruba: [Listen / Download](https://jalsasalana.ng/#jingle-yo)\n` +
        `- 🇳🇬 Hausa: [Listen / Download](https://jalsasalana.ng/#jingle-ha)\n` +
        `- 🇸🇦 Arabic: [Listen / Download](https://jalsasalana.ng/#jingle-ar)\n\n` +
        `📻 **For Circuit Coordinators & Radio Stations:**\n` +
        `Download the complete broadcast bundle: **[Download All 4 Jingles Radio Pack ZIP (10.6 MB)](/audio/jalsa-2026-jingles-pack.zip)**.`;
      sources = ['Sound of Jalsa 2026 Official Audio', directLink];
    } else if (q.includes('theme') || q.includes('topic')) {
      answer = `The official theme of the **72nd Jalsa Salana Nigeria 2026** is:\n\n**“Observing Justice and Human Rights: The foundation for true Global Peace”**\n\nConvening from Friday, December 18 to Sunday, December 20, 2026 at Jamia Ahmadiyya Ilaro, Ogun State.`;
      sources = ['Official 2026 Convention Theme', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (q.includes('date') || q.includes('when') || q.includes('2026') || q.includes('72')) {
      answer = `The **72nd Jalsa Salana Nigeria** will be held from **Friday, December 18 to Sunday, December 20, 2026** at **Jamia Ahmadiyya Ilaro, Ogun State, Nigeria**.\n\nThe convention theme is **“Observing Justice and Human Rights: The foundation for true Global Peace”**. Over 45,000 delegates are expected.`;
      sources = ['Official 2026 Communique', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (
      q.includes('yoruba') ||
      q.includes('ounje') ||
      q.includes('aaro') ||
      q.includes('eko') ||
      q.includes('bawo') ||
      q.includes('nigba wo') ||
      q.includes('adire') ||
      q.includes('dars') && (q.includes('eko') || q.includes('ilaro'))
    ) {
      answer = `Às-Salāmu ‘Alaykum wa Rahmatullāh! Ẹ kú àtìbọ̀ sí **Jalsa Salana Nigeria 2026** (Ọjọ́ Kejìdínlógún sí Ogún oṣù Kejìlá, 2026 ní Jamia Ahmadiyya Ilaro).\n\n` +
        `**• Àkókò Oúnjẹ & Ètò:**\n` +
        `- Oúnjẹ Àárọ̀ (Breakfast): Agogo mẹ́jọ àárọ̀ (8:00 AM lẹ́hìn Dars)\n` +
        `- Oúnjẹ Ọ̀sán (Lunch): Agogo mẹ́ta ọ̀sán (3:00 PM Jímọ̀) / Agogo méjì kọjá ìṣẹ́jú mẹ́ẹ̀dọ́gbọ̀n (1:45 PM Àbámẹ́ta)\n` +
        `- Oúnjẹ Alẹ́ (Dinner): Agogo méje kọjá ìṣẹ́jú ọgbọ̀n (7:30 PM lẹ́hìn Maghrib & Ishaa)\n\n` +
        `**• Ọ̀nà tí ó dára láti Èkó sí Ilaro:**\n` +
        `Láti yẹra fún súnkẹrẹ-fàkẹrẹ ọkọ̀ lójú ọ̀nà Papalanto, tẹ̀lé: Èkó → Ojú ọ̀nà Meran tàbí Kola → Ojú ọ̀nà Ota → Atan-Owode → Owode → Ilaro.\n\n` +
        `⚠️ **Ìkìlọ̀ Ààbò:** Ẹ jọ̀wọ́ ẹ yẹra fún ìrìn-àjò lálẹ́. Tí ẹ bá dé Abẹ́òkúta ní agogo méje alẹ́ (7:00 PM), ẹ wá ibi sùn títí di àárọ̀ ọjọ́ kejì. Ẹ lè pe Dr. Nasir Bello lórí **0803 207 4441**.\n\n` +
        `Kí Ọlọ́hun sọ gbogbo wa ní àwọn ìrìn-àjò wa. Àmín!`;
      sources = ['Official Yoruba Jalsa Guide', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (
      q.includes('hausa') ||
      q.includes('karin kumallo') ||
      q.includes('hanya') ||
      q.includes('yaushe') ||
      q.includes('abinci') ||
      q.includes('zuwa ilaro')
    ) {
      answer = `Assalamu Alaikum wa Rahmatullah! Barka da zuwa **Jalsa Salana Nigeria 2026** (18–20 ga Disamba, 2026 a Jamia Ahmadiyya Ilaro).\n\n` +
        `**• Lokutan Abinci:**\n` +
        `- Karin Kumallo (Breakfast): Karfe 8:00 na safe (bayan Dars)\n` +
        `- Abincin Rana (Lunch): Karfe 3:00 na rana (Juma'a) / Karfe 1:45 na rana (Asabar)\n` +
        `- Abincin Dare (Dinner): Karfe 7:30 na dare (bayan Magriba da Isha'i)\n\n` +
        `**• Hanyar Tafiya daga Ibadan zuwa Ilaro:**\n` +
        `Domin kauce wa cunkoso a hanyar Papalanto:\n` +
        `1. Ibadan → Abeokuta → Itori → Ibese → Ilaro.\n` +
        `2. Wata hanya kuma: Ibadan → Abeokuta → Ita-Oshin (a karkata dama) → Ijoga-Orile → Imasayi → Ibese → Ilaro.\n\n` +
        `⚠️ **Shawarar Tsaro:** A guji tafiyar dare. Idan ka isa Abeokuta da misalin karfe 7:00 na yamma, a nemi wurin kwana har wayewar gari. Lambar Dr. Nasir Bello: **0803 207 4441**.\n\n` +
        `Allah Ya kiyaye hanya ya kuma kawo kowa lafiya. Amin!`;
      sources = ['Official Hausa Jalsa Guide', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (
      q.includes('how i fit') ||
      q.includes('which time') ||
      q.includes('food dey') ||
      q.includes('wetin be') ||
      q.includes('abeg')
    ) {
      answer = `Assalamu Alaikum! Welcome to **Jalsa Salana Nigeria 2026** (18–20 Dec 2026 for Jamia Ahmadiyya Ilaro).\n\n` +
        `**• Food & Meal Times:**\n` +
        `- Breakfast: 8:00 AM sharp after morning dars\n` +
        `- Lunch: 3:00 PM on Friday / 1:45 PM on Saturday\n` +
        `- Dinner: 7:30 PM in the evening after Maghrib and Ishaa prayers\n` +
        `*(All food dey free of charge for every delegate)*\n\n` +
        `**• How to reach Ilaro safely:**\n` +
        `- **From Lagos:** Follow Meran or Kola road enter Ota road → Atan-Owode → Owode → Ilaro. Abeg avoid Papalanto road because of go-slow.\n` +
        `- **From Ibadan:** Ibadan → Abeokuta → Itori (or Ita-Oshin branch right) → Ibese → Ilaro.\n\n` +
        `⚠️ **Safety Rule:** Make person no travel for night o! If you reach Abeokuta by 7:00 PM, find where to sleep till morning. You fit call Dr. Nasir Bello on **0803 207 4441** for help.\n\n` +
        `Safe journey and Allah bless your travel!`;
      sources = ['Jalsa Concierge Pidgin Guide', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (
      q.includes('dining') ||
      q.includes('food') ||
      q.includes('meal') ||
      q.includes('breakfast') ||
      q.includes('lunch') ||
      q.includes('dinner')
    ) {
      answer = `Assalamu Alaikum! In the blessed tradition of hospitality instituted by the Promised Messiah (as), all communal meals at Jalsa Salana Nigeria are served **free of charge** to all registered delegates.\n\n` +
        `**• Official Daily Meal Timetable:**\n` +
        `- **Breakfast:** 8:00 AM – 9:00 AM daily (Served immediately after Morning Dars)\n` +
        `- **Lunch:** 3:00 PM (Friday) / 1:45 PM (Saturday)\n` +
        `- **Dinner:** 7:30 PM (Friday & Saturday, immediately after Maghrib & Ishaa prayers)\n` +
        `- **Sunday Departure Meal:** 7:40 AM – 9:00 AM\n\n` +
        `**• Dining Marquees & Layout:**\n` +
        `- **Men's Sector:** Main Dining Marquee & Auxiliary Dining Pavilion B\n` +
        `- **Women's Sector:** Lajna Main Dining Hall & Annex Marquee (with mother-and-child facilities)\n\n` +
        `⚠️ *Please observe queue discipline and keep the dining marquees clean and hygienic at all times.*`;
      sources = ['Food & Hospitality Committee', '/programme-of-events-jalsa-salana-nigeria-2026'];
    } else if (
      q.includes('medical') ||
      q.includes('clinic') ||
      q.includes('doctor') ||
      q.includes('ambulance') ||
      q.includes('emergency') ||
      q.includes('hospital') ||
      q.includes('first aid')
    ) {
      answer = `Assalamu Alaikum! Delegate health and safety is fully prioritized at Jalsa Salana Nigeria.\n\n` +
        `🚑 **Central Ahmadiyya Medical Clinic:**\n` +
        `- **Location:** Central Sector near Main Administration & Gate 2\n` +
        `- **Availability:** 24 Hours / 7 Days with volunteer doctors, nurses, and pharmacists\n` +
        `- **Services:** Emergency first-aid, vital checks, prescription dispension, and dedicated ambulance transfer service\n` +
        `- **Lajna Wing Clinic:** Dedicated female doctors and nurses in the Lajna enclosure\n\n` +
        `📞 **Emergency Hotline:** **+234 803 525 7264 (+234-803-JALSA-NG)**\n` +
        `For immediate on-ground assistance, contact any uniformed Khuddam security officer or visit the nearest Red Crescent / Medical desk.`;
      sources = ['Central Medical & First Aid Board', 'Jamia Ilaro Emergency Desk'];
    } else if (q.includes('register') || q.includes('badge') || q.includes('tag') || q.includes('portal')) {
      answer = `Registration is open online at **[jalsa.ahmadiyyanigeria.net](https://jalsa.ahmadiyyanigeria.net)**. You can register your entire household, obtain your digital wallet tag, and bypass physical queues at Gate 2 (West Registration Hub).`;
      sources = ['Registration Portal Hub', '/registration'];
    } else if (q.includes('where') || q.includes('venue') || q.includes('location') || q.includes('ilaro') || q.includes('maps') || q.includes('navigation')) {
      answer = `The convention grounds are at **Jamia Ahmadiyya Ilaro, Ogun State, Nigeria** (GPS Coordinates: 6.8872° N, 3.0142° E).\n\n📍 **Live Navigation:** You can open directions directly in [Google Maps](https://www.google.com/maps/dir/?api=1&destination=6.8872,3.0142).\n\nDedicated buses and convoys arrive through Gate 1 (North Expressway Gate) and Gate 2 (West Registration Hub).`;
      sources = ['Travel & Venue Advisory', 'Google Maps Live Link', '/contact'];
    } else {
      answer = `Welcome to Jalsa Salana Nigeria. For specialized inquiries regarding lodging, transport, or medical assistance, please contact the convention secretariat at **+234-803-JALSA-NG** or **info@jalsasalana.ng**, or check our Live Crowd Map.`;
      sources = ['Convention Secretariat'];
    }
  }

  // Log query to database
  let queryId: string | undefined;
  try {
    const log = await prisma.conciergeQuery.create({
      data: {
        sessionId: sessionId || 'guest-session',
        userQuery: query,
        aiResponse: answer,
        category: 'concierge',
        resolved: true,
      },
    });
    queryId = log.id;
  } catch (logErr) {
    // Non-critical
  }

  return { answer, sources, queryId };
}

// -------------------------------------------------------------------
// Feature 2: Personalized Itinerary & Dashboard AI Engine
// -------------------------------------------------------------------
export async function generateItineraryAI(attendee: {
  role: string;
  travelOrigin?: string;
  category?: string;
  userName?: string;
}): Promise<{
  recommendedGate: string;
  welcomeMessage: string;
  itinerary: Array<{ day: string; time: string; session: string; location: string; highlight: string }>;
  practicalTips: string[];
}> {
  const systemInstruction = `You are the Itinerary Architect for Jalsa Salana Nigeria 2026.
Given an attendee's profile (Role: ${attendee.role}, Category: ${attendee.category || 'Delegate'}, Origin: ${attendee.travelOrigin || 'Nigeria'}),
generate a personalized 3-day spiritual schedule, assigned gate recommendations, and logistical advice for their visit to Jamia Ahmadiyya Ilaro.
Return valid JSON adhering strictly to this schema:
{
  "recommendedGate": "Gate 1 (North) or Gate 2 (West)",
  "welcomeMessage": "Personalized 2-sentence welcome",
  "itinerary": [
    { "day": "Day 1 (Friday)", "time": "13:00 - 15:00", "session": "Jumu'ah Prayer & Flag Hoisting", "location": "Main Prayer Grounds", "highlight": "National Amir addresses delegates" }
  ],
  "practicalTips": ["Tip 1", "Tip 2", "Tip 3"]
}`;

  const prompt = `Generate customized Jalsa 2026 itinerary for:
Name: ${attendee.userName || 'Delegate'}
Role: ${attendee.role}
Origin: ${attendee.travelOrigin || 'Lagos / Interstate'}
Category: ${attendee.category || 'Member'}`;

  const responseText = await callGemini(
    [{ role: 'user', parts: [{ text: prompt }] }],
    systemInstruction,
    1200
  );

  if (responseText) {
    try {
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.warn('Failed to parse itinerary JSON from Gemini:', e);
    }
  }

  // Fallback itinerary
  const isLagosOrSouthWest = (attendee.travelOrigin || '').toLowerCase().includes('lagos') || (attendee.travelOrigin || '').toLowerCase().includes('ogun');
  return {
    recommendedGate: isLagosOrSouthWest ? 'Gate 2 (West Registration Hub)' : 'Gate 1 (North Expressway Entry)',
    welcomeMessage: `Welcome to Jalsa Salana Nigeria 2026. We pray your journey to Jamia Ahmadiyya Ilaro is blessed and filled with divine peace.`,
    itinerary: [
      {
        day: 'Day 1 (Friday, Dec 18)',
        time: '1:05 PM – 1:50 PM',
        session: "Jumu'at Services and Asr Prayer",
        location: 'Main Convention Arena',
        highlight: 'Congregational Jumu’ah followed by Live Huzur’s Sermon broadcast at 2:00 PM.',
      },
      {
        day: 'Day 1 (Friday, Dec 18)',
        time: '5:00 PM',
        session: 'Hoisting of Flags & Opening First Session',
        location: 'Main Convention Grounds',
        highlight: 'Official flag hoisting (Liwa-i-Ahmadiyya & Nigeria National Flag) followed by Inaugural Address and Lecture One.',
      },
      {
        day: 'Day 1 (Friday, Dec 18)',
        time: '5:40 PM – 6:20 PM',
        session: 'Lecture One: Message from Hazrat Khalifatul Masih V (aba)',
        location: 'Main Convention Marquee',
        highlight: 'Inaugural Address delivered by Amir Sahib Alhaji Alatoye Folorunso Azeez with Yoruba & Hausa translations.',
      },
      {
        day: 'Day 2 (Saturday, Dec 19)',
        time: '10:50 AM – 11:20 AM',
        session: 'Lecture Two: Official Convention Theme',
        location: 'Main Convention Arena',
        highlight: '“Observing Justice and Human Rights: The foundation for true Global Peace” by Respected Dr Abdussalaam Kofo Alada Sahib.',
      },
      {
        day: 'Day 2 (Saturday, Dec 19)',
        time: '11:45 AM – 1:25 PM',
        session: 'Second Session: Annual Progress Report & Academic Awards',
        location: 'Main Convention Marquee',
        highlight: 'Annual Progress Report by The Respected Amir Sahib, followed by AMJN Academic Merit Awards coordinated by Respected Engr. Tajudeen Oladoja Sahib.',
      },
      {
        day: 'Day 3 (Sunday, Dec 20)',
        time: '6:20 AM – 7:40 AM',
        session: 'Closing Session: Lecture Five & Closing Address',
        location: 'Main Convention Arena',
        highlight: 'Lecture Five by Respected Prof. AbdurRahman Abdullah Sahib, followed by Closing Address and Closing Prayers led by The Respected Amir Sahib.',
      },
    ],
    practicalTips: [
      'Download your Digital ID Pass beforehand on jalsa.ahmadiyyanigeria.net for instant gate access.',
      'Check the Live Crowd Map before proceeding to dining halls during meal hours.',
      'Ablution Complex B (behind the Minaret) generally has faster queues than Front Courtyard Complex A.',
    ],
  };
}

// -------------------------------------------------------------------
// Feature 4: Automated Multilingual Content Localization (EN -> YO, HA, IG)
// -------------------------------------------------------------------
export async function translateContentAI(
  title: string,
  excerpt: string,
  content: string,
  targetLocale: 'YO' | 'HA' | 'IG'
): Promise<{ title: string; excerpt: string; content: string }> {
  const languageNames: Record<string, string> = {
    YO: 'Yoruba (Èdè Yorùbá)',
    HA: 'Hausa (Harshen Hausa)',
    IG: 'Igbo (Asụsụ Igbo)',
  };

  const targetLang = languageNames[targetLocale] || 'Yoruba';

  const systemInstruction = `You are a professional literary and theological translator specializing in Nigerian languages (Yoruba, Hausa, Igbo) and Islamic Ahmadiyya literature.
Translate the provided English article into fluent, authentic, dignified ${targetLang}.
Adhere strictly to:
- Preserve all HTML/Markdown formatting tags (e.g. <h2>, <p>, <blockquote>, <strong>).
- Preserve Islamic honorifics: (saw), (as), (aba), (ra).
- Maintain spiritual eloquence appropriate for Jalsa Salana publications.
Return strictly valid JSON with this format:
{
  "title": "translated title",
  "excerpt": "translated excerpt",
  "content": "translated full content with all HTML/markdown preserved"
}`;

  const prompt = `Title: ${title}
Excerpt: ${excerpt}
Content:
${content.substring(0, 3500)}`;

  const responseText = await callGemini(
    [{ role: 'user', parts: [{ text: prompt }] }],
    systemInstruction,
    2500
  );

  if (responseText) {
    try {
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.title && parsed.content) {
        return parsed;
      }
    } catch (e) {
      console.warn(`Failed to parse translation JSON for ${targetLocale}:`, e);
    }
  }

  // Graceful fallback
  return {
    title: `[${targetLocale}] ${title}`,
    excerpt: `[${targetLocale}] ${excerpt}`,
    content: `<div class="translation-pending"><p><em>(${targetLang} translation in review)</em></p>${content}</div>`,
  };
}

// -------------------------------------------------------------------
// Feature 5: Semantic "Thematic" Search Intent & Summary
// -------------------------------------------------------------------
export async function semanticSearchAI(userQuery: string): Promise<{
  thematicSummary: string;
  extractedThemes: string[];
  searchTerms: string[];
}> {
  const systemInstruction = `You are an expert thematic search analyzer for an Islamic editorial platform (Jalsa Salana Nigeria).
Given a user's search query (which may be conceptual or emotional, e.g. "coping with hardship through prayer" or "justice in society"),
analyze the intent, extract 3-5 core theological themes, generate keyword search terms for database lookup, and write a 2-sentence executive summary addressing that theme from an Islamic/Ahmadiyya perspective.
Return strictly JSON in this format:
{
  "thematicSummary": "2-sentence scholarly summary of the theme",
  "extractedThemes": ["Theme 1", "Theme 2", "Theme 3"],
  "searchTerms": ["keyword1", "keyword2", "keyword3"]
}`;

  const responseText = await callGemini(
    [{ role: 'user', parts: [{ text: `Analyze query: "${userQuery}"` }] }],
    systemInstruction,
    500
  );

  if (responseText) {
    try {
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.thematicSummary && Array.isArray(parsed.searchTerms)) {
        return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse semantic search JSON:', e);
    }
  }

  // Fallback
  return {
    thematicSummary: `Exploring "${userQuery}" within the spiritual archives of Jalsa Salana Nigeria highlights divine justice, righteous conduct, and continuous self-reformation. These teachings inspire believers to manifest equity in daily life.`,
    extractedThemes: ['Spiritual Growth', 'Justice & Equity', 'Jalsa Guidance'],
    searchTerms: userQuery.split(/\s+/).filter((w) => w.length > 2),
  };
}

// CMS Editorial Helpers
export async function generateArticleSEO(title: string, content: string): Promise<{ metaTitle: string; metaDescription: string; excerpt: string }> {
  const plainText = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  let metaTitle = `${title} | Jalsa Salana Nigeria`;
  if (metaTitle.length > 60) metaTitle = title.length <= 60 ? title : `${title.substring(0, 57)}...`;

  const sentences = plainText.split(/[.?!]/).map((s) => s.trim()).filter((s) => s.length > 20);
  let metaDescription = sentences[0] || plainText.substring(0, 150);
  if (metaDescription.length > 155) metaDescription = `${metaDescription.substring(0, 152)}...`;

  let excerpt = sentences.slice(0, 2).join('. ');
  if (!excerpt.endsWith('.')) excerpt += '.';
  if (excerpt.length > 260) excerpt = `${excerpt.substring(0, 255)}...`;

  return { metaTitle, metaDescription, excerpt };
}

export async function checkEditorialPolish(content: string): Promise<{ score: number; suggestions: string[] }> {
  const suggestions: string[] = [];
  const text = content.toLowerCase();

  if (text.includes('mirza ghulam ahmad') && !text.includes('(as)')) {
    suggestions.push('Add the Islamic honorific (as) after the Promised Messiah: "Hazrat Mirza Ghulam Ahmad (as)".');
  }
  if (text.includes('mirza masroor ahmad') && !text.includes('(aba)')) {
    suggestions.push('Add the Caliphal honorific (aba) after His Holiness: "Hazrat Mirza Masroor Ahmad (aba)".');
  }
  if (text.includes('holy prophet') && !text.includes('(saw)') && !text.includes('(sa)')) {
    suggestions.push('Add (saw) after the Holy Prophet Muhammad.');
  }
  if (!text.includes('<h2>') && content.length > 500) {
    suggestions.push('Consider adding H2 subheadings to improve reader engagement.');
  }
  if (content.length > 1000 && !text.includes('<blockquote>')) {
    suggestions.push('Consider incorporating a pull-quote citation from the Holy Quran or Promised Messiah (as).');
  }

  const score = Math.max(70, 100 - suggestions.length * 10);
  return { score, suggestions };
}
