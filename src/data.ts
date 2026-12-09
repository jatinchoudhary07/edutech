export type CountryName =
  | 'Russia'
  | 'Kyrgyzstan'
  | 'Kazakhstan'
  | 'Georgia'
  | 'Uzbekistan'
  | 'Nepal';

export interface CountryInfo {
  name: CountryName;
  flag: string;
  universityCount: number;
  summary: string;
  image: string;
  /* Which filter chips on the destinations page show this country. */
  tags: DestinationTag[];
}

export type DestinationTag = 'nmc' | 'affordable' | 'popular' | 'living';

export interface University {
  id: string;
  name: string;
  city: string;
  country: CountryName;
  flag: string;
  estYear: number;
  medium: string;
  annualFee: string;
  duration: string;
  highlights: string[];
  bannerGradient: string;
  image: string;
}

export interface DoubtItem {
  icon: string;
  tone: 'blue' | 'green' | 'violet' | 'teal' | 'orange' | 'sky';
  tag: string;
  question: string;
  answer: string;
}

export interface FeatureItem {
  icon: string;
  title: string;
  description: string;
  accent: string;
}

export interface JourneyStep {
  stepNumber: string;
  label: string;
  title: string;
  description: string;
  pill: string;
}

export interface ReviewItem {
  name: string;
  role: string;
  quote: string;
}

export type FaqCategory = 'All' | 'Eligibility' | 'Admissions' | 'Safety & FMGE';

export interface FaqItem {
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
}

const FLAGS = {
  ru: new URL('../assets/flags/ru.svg', import.meta.url).href,
  kg: new URL('../assets/flags/kg.svg', import.meta.url).href,
  kz: new URL('../assets/flags/kz.svg', import.meta.url).href,
  ge: new URL('../assets/flags/ge.svg', import.meta.url).href,
  uz: new URL('../assets/flags/uz.svg', import.meta.url).href,
  np: new URL('../assets/flags/np.svg', import.meta.url).href
} as const;

export const COUNTRIES: CountryInfo[] = [
  {
    name: 'Russia',
    flag: FLAGS.ru,
    universityCount: 10,
    summary: 'Study MBBS with structured medical education and global recognition.',
    image: new URL('../assets/destinations/russia.webp', import.meta.url).href,
    tags: ['nmc', 'popular']
  },
  {
    name: 'Kyrgyzstan',
    flag: FLAGS.kg,
    universityCount: 5,
    summary: 'English-medium options, Indian mess facilities, and low living costs.',
    image: new URL('../assets/destinations/kyrgyzstan.webp', import.meta.url).href,
    tags: ['nmc', 'affordable', 'living']
  },
  {
    name: 'Kazakhstan',
    flag: FLAGS.kz,
    universityCount: 6,
    summary: 'Modern medical universities, clinical exposure, and safe campuses.',
    image: new URL('../assets/destinations/kazakhstan.webp', import.meta.url).href,
    tags: ['nmc', 'affordable', 'popular']
  },
  {
    name: 'Georgia',
    flag: FLAGS.ge,
    universityCount: 4,
    summary: 'European-standard programs, English-medium education, and modern labs.',
    image: new URL('../assets/destinations/georgia.webp', import.meta.url).href,
    tags: ['nmc']
  },
  {
    name: 'Uzbekistan',
    flag: FLAGS.uz,
    universityCount: 5,
    summary: 'Structured clinical training, Indian food, and supportive hostels.',
    image: new URL('../assets/destinations/uzbekistan.webp', import.meta.url).href,
    tags: ['nmc', 'affordable']
  },
  {
    name: 'Nepal',
    flag: FLAGS.np,
    universityCount: 5,
    summary: 'Cultural familiarity, Indian-pattern curriculum, and strong FMGE pass rates.',
    image: new URL('../assets/destinations/nepal.webp', import.meta.url).href,
    tags: ['nmc']
  }
];

export const UNIVERSITIES: University[] = [
  {
    id: 'lomonosov',
    name: 'Lomonosov Moscow State University',
    city: 'Moscow, Russia',
    country: 'Russia',
    flag: FLAGS.ru,
    estYear: 1755,
    medium: 'ENGLISH / RUSSIAN',
    annualFee: '$5,500 / yr',
    duration: '6 Years (incl. Internship)',
    highlights: ['NMC & WHO Listed', 'Top Global Ranking', 'Dedicated Indian Mess'],
    bannerGradient: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
    image: new URL('../assets/universities/lomonosov.jpg', import.meta.url).href
  },
  {
    id: 'rudn',
    name: 'RUDN University',
    city: 'Moscow, Russia',
    country: 'Russia',
    flag: FLAGS.ru,
    estYear: 1960,
    medium: 'ENGLISH',
    annualFee: '$6,200 / yr',
    duration: '6 Years (incl. Internship)',
    highlights: ['NMC Approved', 'Multicultural Campus', 'FMGE Coaching Included'],
    bannerGradient: 'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)',
    image: new URL('../assets/universities/rudn.jpg', import.meta.url).href
  },
  {
    id: 'kazan',
    name: 'Kazan State Medical University',
    city: 'Kazan, Russia',
    country: 'Russia',
    flag: FLAGS.ru,
    estYear: 1814,
    medium: 'ENGLISH',
    annualFee: '$5,200 / yr',
    duration: '6 Years (incl. Internship)',
    highlights: ['200+ Years Legacy', 'High FMGE Pass Rate', 'Safe Separate Hostels'],
    bannerGradient: 'linear-gradient(135deg, #1d4ed8 0%, #6366f1 100%)',
    image: new URL('../assets/universities/kazan.jpg', import.meta.url).href
  },
  {
    id: 'sechenov',
    name: 'I.M. Sechenov First Moscow State Medical University',
    city: 'Moscow, Russia',
    country: 'Russia',
    flag: FLAGS.ru,
    estYear: 1758,
    medium: 'ENGLISH',
    annualFee: '$7,500 / yr',
    duration: '6 Years (incl. Internship)',
    highlights: ['Premier Medical Institute', 'WHO & NMC Listed', 'Modern Simulation Labs'],
    bannerGradient: 'linear-gradient(135deg, #312e81 0%, #4f46e5 100%)',
    image: new URL('../assets/universities/sechenov.jpg', import.meta.url).href
  },
  {
    id: 'orenburg',
    name: 'Orenburg State Medical University',
    city: 'Orenburg, Russia',
    country: 'Russia',
    flag: FLAGS.ru,
    estYear: 1944,
    medium: 'ENGLISH',
    annualFee: '$4,200 / yr',
    duration: '6 Years (incl. Internship)',
    highlights: ['Budget-Friendly Fees', 'Large Indian Community', 'NMC Compliant'],
    bannerGradient: 'linear-gradient(135deg, #0369a1 0%, #0ea5e9 100%)',
    image: new URL('../assets/universities/orenburg.jpg', import.meta.url).href
  },
  {
    id: 'kursk',
    name: 'Kursk State Medical University',
    city: 'Kursk, Russia',
    country: 'Russia',
    flag: FLAGS.ru,
    estYear: 1935,
    medium: 'ENGLISH',
    annualFee: '$4,900 / yr',
    duration: '6 Years (incl. Internship)',
    highlights: ['100% English Medium', 'Clinical Rotations', 'On-Campus Hostel'],
    bannerGradient: 'linear-gradient(135deg, #1e40af 0%, #2563eb 100%)',
    image: new URL('../assets/universities/kursk.jpg', import.meta.url).href
  },
  {
    id: 'knu',
    name: 'Kyrgyz National University',
    city: 'Bishkek, Kyrgyzstan',
    country: 'Kyrgyzstan',
    flag: FLAGS.kg,
    estYear: 1925,
    medium: 'ENGLISH',
    annualFee: '$3,500 / yr',
    duration: '5+1 Years',
    highlights: ['Exclusive KMC Partner', 'Indian Mess & Wardens', 'NMC & WHO Listed'],
    bannerGradient: 'linear-gradient(135deg, #b91c1c 0%, #ef4444 100%)',
    image: new URL('../assets/universities/knu.jpg', import.meta.url).href
  },
  {
    id: 'osh',
    name: 'Osh State University',
    city: 'Osh, Kyrgyzstan',
    country: 'Kyrgyzstan',
    flag: FLAGS.kg,
    estYear: 1951,
    medium: 'ENGLISH',
    annualFee: '$3,300 / yr',
    duration: '5+1 Years',
    highlights: ['Affordable Tuition', 'Early Clinical Exposure', 'NMC Recognised'],
    bannerGradient: 'linear-gradient(135deg, #991b1b 0%, #dc2626 100%)',
    image: new URL('../assets/universities/osh.jpg', import.meta.url).href
  },
  {
    id: 'kaznmu',
    name: 'Asfendiyarov Kazakh National Medical University',
    city: 'Almaty, Kazakhstan',
    country: 'Kazakhstan',
    flag: FLAGS.kz,
    estYear: 1930,
    medium: 'ENGLISH',
    annualFee: '$4,300 / yr',
    duration: '5+1 Years',
    highlights: ['Top Ranked in Kazakhstan', 'NMC & WHO Approved', 'Indian Food Available'],
    bannerGradient: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
    image: new URL('../assets/universities/kaznmu.jpg', import.meta.url).href
  },
  {
    id: 'astana',
    name: 'Astana Medical University',
    city: 'Astana, Kazakhstan',
    country: 'Kazakhstan',
    flag: FLAGS.kz,
    estYear: 1964,
    medium: 'ENGLISH',
    annualFee: '$4,100 / yr',
    duration: '5+1 Years',
    highlights: ['Capital City Campus', 'Modern Teaching Hospitals', 'Safe Hostels'],
    bannerGradient: 'linear-gradient(135deg, #0369a1 0%, #38bdf8 100%)',
    image: new URL('../assets/universities/astana.jpg', import.meta.url).href
  },
  {
    id: 'tsmu',
    name: 'Tbilisi State Medical University',
    city: 'Tbilisi, Georgia',
    country: 'Georgia',
    flag: FLAGS.ge,
    estYear: 1918,
    medium: 'ENGLISH',
    annualFee: '$6,000 / yr',
    duration: '6 Years',
    highlights: ['European Standard MD', 'USMLE/FMGE Aligned', 'NMC Listed'],
    bannerGradient: 'linear-gradient(135deg, #be123c 0%, #f43f5e 100%)',
    image: new URL('../assets/universities/tsmu.jpg', import.meta.url).href
  },
  {
    id: 'tashkent',
    name: 'Tashkent Medical Academy',
    city: 'Tashkent, Uzbekistan',
    country: 'Uzbekistan',
    flag: FLAGS.uz,
    estYear: 1920,
    medium: 'ENGLISH',
    annualFee: '$3,600 / yr',
    duration: '5+1 Years',
    highlights: ['Government University', 'Indian Hostel & Mess', 'NMC Compliant'],
    bannerGradient: 'linear-gradient(135deg, #047857 0%, #10b981 100%)',
    image: new URL('../assets/universities/tashkent.jpg', import.meta.url).href
  },
  {
    id: 'bpkihs',
    name: 'B.P. Koirala Institute of Health Sciences',
    city: 'Dharan, Nepal',
    country: 'Nepal',
    flag: FLAGS.np,
    estYear: 1993,
    medium: 'ENGLISH',
    annualFee: '₹12L – ₹15L / yr',
    duration: '5.5 Years',
    highlights: ['Indian Curriculum Match', 'No Visa Required', 'Top FMGE Results'],
    bannerGradient: 'linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%)',
    image: new URL('../assets/universities/bpkihs.jpg', import.meta.url).href
  }
];

export const DOUBTS: DoubtItem[] = [
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e5bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    tone: 'blue',
    tag: 'THE BIG QUESTION',
    question: 'Which country is right for my budget & career?',
    answer:
      'We map your budget, NEET score, and career goals to find the perfect country — Russia, Kyrgyzstan, Kazakhstan, Georgia, Uzbekistan, or Nepal.'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e5bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
    tone: 'green',
    tag: 'PLANNING SUPPORT',
    question: 'How do I compare options safely?',
    answer:
      'KMC helps you compare countries, universities, recognition, hostel, food, visa, and student support before you commit.'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e5bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/></svg>',
    tone: 'violet',
    tag: 'VISA',
    question: 'Will I get a visa?',
    answer: '99% visa success rate. We handle invitation letters, apostille, translation, and embassy documentation.'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e5bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5"/></svg>',
    tone: 'teal',
    tag: 'RECOGNITION',
    question: 'Is the degree valid in India?',
    answer:
      'Every university we work with is NMC approved, WHO listed, and follows the 54+12 month clinical internship guidelines.'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    tone: 'orange',
    tag: 'SUPPORT',
    question: 'Will my child be safe abroad?',
    answer:
      "Indian food, separate boys' & girls' hostels with wardens, 24/7 helpline, and local coordinators — complete peace of mind for parents."
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e5bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>',
    tone: 'sky',
    tag: 'FMGE / NEXT',
    question: 'What about the licensing exam?',
    answer:
      "Our FMGE/NExT coaching program starts from Year 1. We don't wait until you graduate to prepare you."
  }
];

export const FEATURES: FeatureItem[] = [
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1e5bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-4h6v4"/></svg>',
    title: 'Officially Registered',
    description: 'Registered in Kyrgyzstan, Kazakhstan & Russia. Operating with full legal standing internationally.',
    accent: '#1e5bff'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5"/></svg>',
    title: 'Exclusive University Partner',
    description: 'Direct official university partnerships including exclusive tie-up with Kyrgyz National University.',
    accent: '#0d9488'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    title: 'Indian Mess Facility',
    description: 'Home-style hygienic Indian food at partner universities so your child never misses home.',
    accent: '#f59e0b'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v14M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/></svg>',
    title: 'Safe Separate Hostels',
    description: "Dedicated boys' and girls' hostels with 24×7 CCTV security and Indian wardens at all partner campuses.",
    accent: '#10b981'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    title: 'End-to-End Support',
    description: 'Admission letter, apostille, visa, flight booking, and airport pickup — we handle every detail.',
    accent: '#6366f1'
  },
  {
    icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    title: '5+1 Year Support',
    description: 'Our relationship does not end at admission. Full on-ground support through the entire MBBS duration.',
    accent: '#eab308'
  }
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    stepNumber: '01',
    label: 'Free Counseling',
    title: 'Free Counseling',
    description:
      'Share your NEET score, budget, and preferences. Our expert counselors personally guide you to the university that fits your profile and goals perfectly.',
    pill: '✓ Available 7 days a week · Online & In-person'
  },
  {
    stepNumber: '02',
    label: 'Selection & Apply',
    title: 'Selection & Apply',
    description:
      'We shortlist the best-fit NMC-approved universities, handle your full application, secure the official invitation letter, and manage all document paperwork.',
    pill: '✓ Zero donation & transparent fee structure'
  },
  {
    stepNumber: '03',
    label: 'Visa & Travel',
    title: 'Visa & Travel',
    description:
      'Our visa desk completes embassy filing with a 99% success rate, arranges group flights, and ensures airport pickup and hostel check-in on arrival.',
    pill: '✓ Guided pre-departure orientation'
  },
  {
    stepNumber: '04',
    label: 'Admission & Support',
    title: 'Admission & Support',
    description:
      'Settle into safe hostels with Indian mess facilities, university registration, local SIM/banking setup, and Year-1 FMGE/NExT coaching support.',
    pill: '✓ Full 5+1 year on-ground student care'
  }
];

export const REVIEWS: ReviewItem[] = [
  {
    name: 'Dr. Ananya Verma',
    role: 'FMGE Cleared · Kazan State Medical University',
    quote:
      'KMC Edutech guided me from NEET counselling in Jaipur all the way through my 6 years in Russia. Their Year-1 FMGE prep made clearing the licensing exam smooth.'
  },
  {
    name: 'Rajesh & Sunita Sharma',
    role: 'Parents · Kyrgyz National University',
    quote:
      'As parents we were worried about safety and food. KMC ensured a separate girls hostel, Indian mess, and local coordinators who stay in touch with us.'
  },
  {
    name: 'Rohan Kulkarni',
    role: 'MBBS 3rd Year · Astana Medical University',
    quote:
      'Zero hidden charges and exact fee transparency. Everything promised during counseling—from invitation letter to airport pickup—was delivered on time.'
  }
];

export interface FmgeHero {
  name: string;
  initials: string;
  university: string;
  color: string;
  image: string;
}

export const FMGE_HEROES: FmgeHero[] = [
  {
    name: 'Dr. Shreyshri Menga',
    initials: 'SM',
    university: 'Russia',
    color: '#1e40af',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Prahalad Singh Dodiya',
    initials: 'PS',
    university: 'Kyrgyzstan',
    color: '#0f766e',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Narendra Bajya',
    initials: 'NB',
    university: 'Russia',
    color: '#15803d',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Suhani',
    initials: 'DS',
    university: 'Russia',
    color: '#b91c1c',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Utkarsha Pareek',
    initials: 'UP',
    university: 'Kazakhstan',
    color: '#0369a1',
    image: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Ritu Choudhary',
    initials: 'RC',
    university: 'Russia',
    color: '#4338ca',
    image: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Ankit Dudi',
    initials: 'AD',
    university: 'Kyrgyzstan',
    color: '#0f766e',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Amit Choudhary',
    initials: 'AC',
    university: 'Russia',
    color: '#334155',
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Himanshu',
    initials: 'DH',
    university: 'Georgia',
    color: '#9a3412',
    image: 'https://images.unsplash.com/photo-1618498082410-b4aa22193b38?auto=format&fit=crop&w=400&q=80'
  },
  {
    name: 'Dr. Shipha',
    initials: 'DS',
    university: 'Russia',
    color: '#6d28d9',
    image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=400&q=80'
  }
];

export const FAQS: FaqItem[] = [
  {
    category: 'Eligibility',
    question: 'Is MBBS from abroad valid in India?',
    answer:
      'Yes. Universities recommended by KMC Edutech are selected with recognition, eligibility, and Indian student requirements in mind. Graduates must follow the latest NMC rules and qualifying process to practise in India.'
  },
  {
    category: 'Admissions',
    question: 'How does KMC help compare MBBS abroad options?',
    answer:
      'We compare tuition fees, hostel & Indian mess quality, clinical exposure, medium of instruction, and historical FMGE/NExT outcomes across 6 countries so families decide with clarity.'
  },
  {
    category: 'Eligibility',
    question: 'Do I need NEET to study MBBS abroad?',
    answer:
      'Yes, qualifying NEET-UG is mandatory as per National Medical Commission (NMC) guidelines for Indian students who plan to practise medicine in India.'
  },
  {
    category: 'Admissions',
    question: 'How does KMC Edutech help with the admission process?',
    answer:
      'From university shortlisting and official invitation letters to apostille, visa filing, flight booking, and airport pickup, KMC handles the complete end-to-end process.'
  },
  {
    category: 'Safety & FMGE',
    question: 'What about FMGE / NExT preparation?',
    answer:
      'Our structured FMGE/NExT coaching begins in Year 1 itself so students build strong clinical and licensing exam readiness alongside their MBBS degree.'
  },
  {
    category: 'Safety & FMGE',
    question: 'Is it safe for students to study abroad?',
    answer:
      "Yes. Partner campuses provide separate boys' and girls' hostels with 24×7 security, Indian wardens, hygienic Indian mess food, and local KMC coordinators."
  }
];
