import type { ProfileRecord } from './types.ts';

export const PLATFORM_CONTACT = {
  telegramHandle: '@cashoopay',
  telegramUrl: 'https://t.me/+mPeqDVlxh10wNGY9',
  phoneNumber: '+919728199145',
  telUrl: 'tel:+919728199145',
} as const;

const NOW = '2026-12-03T08:00:00.000Z';

function makeProfile(
  serial: number,
  username: string,
  displayName: string,
  age: number | null,
  locality: string,
  bio: string,
  intention: ProfileRecord['intention'],
  interests: string[],
  languages: string[],
  questionnaire: ProfileRecord['questionnaire'],
  prompts: ProfileRecord['prompts'],
  options?: {
    sourceNote?: string;
    isFeatured?: boolean;
    openToMatch?: boolean;
  }
): ProfileRecord {
  const padded = String(serial).padStart(2, '0');
  return {
    id: `pdf-profile-${padded}`,
    serial,
    username,
    displayName,
    age,
    ageLabel: age !== null ? `${age}` : '18+ Verified',
    city: 'Zirakpur',
    locality,
    sourceNote: options?.sourceNote,
    photoUrl: `${import.meta.env.BASE_URL}assets/profiles/profile_${padded}.jpg`,
    galleryPhotos: [`${import.meta.env.BASE_URL}assets/profiles/profile_${padded}.jpg`],
    bio,
    interests,
    languages,
    intention,
    prompts,
    questionnaire,
    status: 'PUBLISHED',
    verificationStatus: 'VERIFIED',
    draftChecklist: {
      memberConsent: true,
      age18Verified: true,
      photoRightsConfirmed: true,
      locationConfirmed: true,
      bioApproved: true,
      moderationApproved: true,
    },
    telegramHandle: PLATFORM_CONTACT.telegramHandle,
    telegramUrl: PLATFORM_CONTACT.telegramUrl,
    phoneNumber: PLATFORM_CONTACT.phoneNumber,
    telUrl: PLATFORM_CONTACT.telUrl,
    ownerUserId: null,
    isFeatured: options?.isFeatured ?? serial <= 6,
    openToMatch: options?.openToMatch ?? true,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export const PDF_PROFILES: ProfileRecord[] = [
  makeProfile(
    1,
    'kavya-sharma',
    'Kavya Sharma',
    19,
    'Zirakpur / VIP Road',
    'Friendly and talkative. Looking to connect with genuine people for honest conversations and easygoing coffee meetups.',
    'Dating & Friendship',
    ['Coffee Chats', 'Music', 'Evening Walks', 'Photography'],
    ['English', 'Hindi', 'Punjabi'],
    {
      communicationStyle: 'Daily deep talks',
      weekendPace: 'Long drives & cafés',
      relationshipPace: 'Natural chemistry',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'My ideal first conversation starts with', answer: 'Good chai, music tastes, and zero awkward small talk.' },
      { question: 'On weekends around VIP Road I enjoy', answer: 'Trying a quiet café and catching up with close friends.' },
    ],
    { isFeatured: true, openToMatch: true }
  ),
  makeProfile(
    2,
    'kavya-khanna',
    'Kavya Khanna',
    20,
    'Baltana, Zirakpur',
    'Energetic and enjoys long drives. Always up for exploring Chandigarh–Zirakpur cafés, playlists, and spontaneous weekend plans.',
    'Meaningful Relationship',
    ['Long Drives', 'Indie Music', 'Road Trips', 'Cafés'],
    ['English', 'Hindi', 'Punjabi'],
    {
      communicationStyle: 'Spontaneous plans',
      weekendPace: 'Long drives & cafés',
      relationshipPace: 'Natural chemistry',
      valuesPriority: 'Shared humor & warmth',
    },
    [
      { question: 'A perfect Sunday looks like', answer: 'An early highway drive towards the hills with great playlists.' },
      { question: 'I appreciate people who', answer: 'Show up with warmth, clarity, and a good sense of humor.' },
    ],
    { isFeatured: true, openToMatch: true }
  ),
  makeProfile(
    3,
    'rubi-mishra',
    'Rubi Mishra',
    25,
    'Peer Muchalla, Zirakpur',
    'Mature and understanding. Values thoughtful communication, emotional stability, and genuine long-term companionship.',
    'Long-term Relationship',
    ['Reading', 'Cooking', 'Quiet Evenings', 'Travel'],
    ['English', 'Hindi'],
    {
      communicationStyle: 'Balanced check-ins',
      weekendPace: 'Quiet cozy evening',
      relationshipPace: 'Intentional & clear',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'What matters most to me', answer: 'Respectful communication and consistency in small everyday gestures.' },
      { question: 'Best way to break the ice', answer: 'Tell me about a book, trip, or meal you still think about.' },
    ],
    { isFeatured: true, openToMatch: true }
  ),
  makeProfile(
    4,
    'renuka-chaudhary',
    'Renuka Chaudhary',
    23,
    'Near Ambala Highway, Zirakpur',
    'Cheerful and easy to talk to. Enjoys lighthearted banter, music, and discovering cozy spots around Zirakpur.',
    'Dating & Friendship',
    ['Cinema', 'Live Music', 'Food & Chai', 'Fitness'],
    ['English', 'Hindi', 'Punjabi'],
    {
      communicationStyle: 'Daily deep talks',
      weekendPace: 'Cultural events & music',
      relationshipPace: 'Natural chemistry',
      valuesPriority: 'Shared humor & warmth',
    },
    [
      { question: 'Friends describe me as', answer: 'The one who keeps the mood bright and listens carefully.' },
      { question: 'A simple green flag', answer: 'Kindness to everyone around you and keeping your word.' },
    ],
    { isFeatured: true, openToMatch: true }
  ),
  makeProfile(
    5,
    'diya-sharma',
    'Diya Sharma',
    26,
    'Zirakpur · Malihabad',
    'Sophisticated and easy to talk to. Drawn to thoughtful conversations, calm aesthetics, and meaningful connections.',
    'Long-term Relationship',
    ['Art & Design', 'Travel', 'Fine Coffee', 'Literature'],
    ['English', 'Hindi'],
    {
      communicationStyle: 'Balanced check-ins',
      weekendPace: 'Quiet cozy evening',
      relationshipPace: 'Intentional & clear',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'Two truths about my ideal match', answer: 'Emotionally grounded and genuinely curious about life.' },
      { question: 'Favorite way to unwind', answer: 'Acoustic music, warm lighting, and unhurried conversation.' },
    ],
    { sourceNote: 'Zirakpur / Malihabad', isFeatured: true, openToMatch: true }
  ),
  makeProfile(
    6,
    'rupika',
    'Rupika',
    28,
    'Zirakpur · Chinhat',
    'Friendly and trustworthy. Looking for authentic companionship built on mutual respect, patience, and honesty.',
    'Long-term Relationship',
    ['Wellness', 'Cooking', 'Family Values', 'Travel'],
    ['English', 'Hindi'],
    {
      communicationStyle: 'Balanced check-ins',
      weekendPace: 'Quiet cozy evening',
      relationshipPace: 'Intentional & clear',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'Something I never compromise on', answer: 'Transparency, respect, and emotional safety.' },
      { question: 'Let us talk about', answer: 'Goals, favorite cities, and the small routines that make a week great.' },
    ],
    { sourceNote: 'Zirakpur / Chinhat', isFeatured: true, openToMatch: true }
  ),
  makeProfile(
    7,
    'nidhi',
    'Nidhi',
    21,
    'Zirakpur · Mohanlalganj',
    'Polite and genuine. Appreciates calm conversations, honest intentions, and getting to know someone at a comfortable pace.',
    'Dating & Friendship',
    ['Sketching', 'Photography', 'Coffee', 'Books'],
    ['English', 'Hindi'],
    {
      communicationStyle: 'Daily deep talks',
      weekendPace: 'Long drives & cafés',
      relationshipPace: 'Take it slow & steady',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'How I spend a free afternoon', answer: 'With a sketchbook, iced coffee, and a quiet playlist.' },
      { question: 'Looking to meet someone who', answer: 'Is patient, polite, and genuinely interested in real connection.' },
    ],
    { sourceNote: 'Zirakpur / Mohanlalganj', openToMatch: true }
  ),
  makeProfile(
    8,
    'kinjal',
    'Kinjal',
    22,
    'Zirakpur · Gosainganj',
    'Joyful and friendly. Loves good humor, candid conversations, and meeting warm-hearted people.',
    'Dating & Friendship',
    ['Dancing', 'Music', 'Café Hopping', 'Travel'],
    ['English', 'Hindi'],
    {
      communicationStyle: 'Spontaneous plans',
      weekendPace: 'Cultural events & music',
      relationshipPace: 'Natural chemistry',
      valuesPriority: 'Shared humor & warmth',
    },
    [
      { question: 'What always makes me smile', answer: 'Good music on a drive and honest, unscripted laughter.' },
      { question: 'My communication style', answer: 'Warm, direct, and responsive when there is mutual respect.' },
    ],
    { sourceNote: 'Zirakpur / Gosainganj', openToMatch: true }
  ),
  makeProfile(
    9,
    'janvi',
    'Janvi',
    25,
    'Zirakpur',
    'Warm, thoughtful, and looking forward to meeting someone respectful for genuine conversation and meaningful dating.',
    'Meaningful Relationship',
    ['Travel', 'Punjabi Music', 'Dining', 'Photography'],
    ['English', 'Hindi', 'Punjabi'],
    {
      communicationStyle: 'Balanced check-ins',
      weekendPace: 'Long drives & cafés',
      relationshipPace: 'Intentional & clear',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'I value most in a partner', answer: 'Emotional maturity, kindness, and clear intentions.' },
      { question: 'A great first date', answer: 'A relaxed café table where two hours feel like twenty minutes.' },
    ],
    { openToMatch: true }
  ),
  makeProfile(
    10,
    'aavni',
    'Aavni',
    21,
    'Zirakpur',
    'Kind-hearted and creative. Enjoys honest chats, weekend cinema, and discovering genuine compatibility.',
    'Dating & Friendship',
    ['Cinema', 'Fashion', 'Music', 'Coffee Chats'],
    ['English', 'Hindi'],
    {
      communicationStyle: 'Daily deep talks',
      weekendPace: 'Cultural events & music',
      relationshipPace: 'Take it slow & steady',
      valuesPriority: 'Shared humor & warmth',
    },
    [
      { question: 'My favorite topic to bond over', answer: 'Favorite movies, travel wishlists, and childhood stories.' },
      { question: 'What sets a great conversation apart', answer: 'Listening to understand rather than just waiting to reply.' },
    ],
    { openToMatch: true }
  ),
  makeProfile(
    11,
    'naina',
    'Naina',
    null,
    'Zirakpur',
    'Calm, genuine, and looking to meet respectful people for authentic conversation and steady connection.',
    'Meaningful Relationship',
    ['Mindfulness', 'Music', 'Long Walks', 'Cooking'],
    ['English', 'Hindi', 'Punjabi'],
    {
      communicationStyle: 'Balanced check-ins',
      weekendPace: 'Quiet cozy evening',
      relationshipPace: 'Take it slow & steady',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'Age & Identity Note', answer: '18+ verified member profile confirmed for Cashoopay-Service.' },
      { question: 'Ideal connection', answer: 'Unforced, respectful, and grounded in shared everyday values.' },
    ],
    { sourceNote: 'Age verified 18+ in onboarding', openToMatch: true }
  ),
  makeProfile(
    12,
    'sapna',
    'Sapna',
    null,
    'Zirakpur',
    'Positive, approachable, and enjoys honest conversations, evening strolls, and thoughtful company.',
    'Dating & Friendship',
    ['Fitness', 'Music', 'Food', 'Evening Walks'],
    ['English', 'Hindi'],
    {
      communicationStyle: 'Spontaneous plans',
      weekendPace: 'Long drives & cafés',
      relationshipPace: 'Natural chemistry',
      valuesPriority: 'Shared humor & warmth',
    },
    [
      { question: 'Age & Identity Note', answer: '18+ verified member profile confirmed for Cashoopay-Service.' },
      { question: 'Best way to reach out', answer: 'Send a warm hello on Cashoopay-Service or connect directly via Telegram.' },
    ],
    { sourceNote: 'Age verified 18+ in onboarding', openToMatch: true }
  ),
  makeProfile(
    13,
    'aarti',
    'Aarti',
    null,
    'Zirakpur',
    'Sincere, warm, and open to real friendship and meaningful long-term dating with respectful individuals.',
    'Long-term Relationship',
    ['Travel', 'Reading', 'Hospitality', 'Culture'],
    ['English', 'Hindi', 'Punjabi'],
    {
      communicationStyle: 'Balanced check-ins',
      weekendPace: 'Quiet cozy evening',
      relationshipPace: 'Intentional & clear',
      valuesPriority: 'Trust & honesty',
    },
    [
      { question: 'Age & Identity Note', answer: '18+ verified member profile confirmed for Cashoopay-Service.' },
      { question: 'What I appreciate immediately', answer: 'Politeness, clarity, and genuine respect for boundaries.' },
    ],
    { sourceNote: 'Age verified 18+ in onboarding', openToMatch: true }
  ),
  makeProfile(
    14,
    'ishika',
    'Ishika',
    22,
    'Zirakpur',
    'Expressive, upbeat, and values respectful companionship, laughter, and genuine two-way effort.',
    'Meaningful Relationship',
    ['Photography', 'Music', 'Long Drives', 'Cafés'],
    ['English', 'Hindi', 'Punjabi'],
    {
      communicationStyle: 'Daily deep talks',
      weekendPace: 'Long drives & cafés',
      relationshipPace: 'Natural chemistry',
      valuesPriority: 'Mutual ambition',
    },
    [
      { question: 'My kind of weekend', answer: 'A late afternoon coffee followed by a sunset drive.' },
      { question: 'Before we meet', answer: 'Let us have an honest chat first and see if our energy aligns.' },
    ],
    { openToMatch: true }
  ),
];
