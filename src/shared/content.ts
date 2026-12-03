import type {
  BlogPostRecord,
  CityInfoRecord,
  CompatibilityAnswers,
} from './types.ts';

export const MEMBERSHIP_TIERS = [
  {
    id: 'Free' as const,
    name: 'Free',
    audience: 'For getting started safely',
    priceInr: '₹0 / month',
    description: 'Essential discovery, safety tools, and mutual match messaging are always free.',
    limits: [
      'Browse all verified Zirakpur profiles',
      '10 profile likes per day',
      'Unlimited chat with mutual matches',
      'Direct Telegram & Calling connection on profiles',
      'Full Safety Center, blocking, reporting, and Date Safety plans',
    ],
  },
  {
    id: 'Gold' as const,
    name: 'Gold',
    audience: 'For intentional daily discovery',
    priceInr: '₹499 / month',
    description: 'Expanded daily discovery, saved profile folders, and compatibility breakdowns.',
    limits: [
      'Unlimited daily likes & profile saves',
      'Filter by relationship intention & communication pace',
      'Priority placement in Discovery queues',
      'Full compatibility factor breakdown',
      'All essential Safety Center tools included',
    ],
  },
  {
    id: 'Platinum' as const,
    name: 'Platinum',
    audience: 'For dedicated long-term search',
    priceInr: '₹999 / month',
    description: 'Priority verification review, event early access, and read receipts.',
    limits: [
      'Everything in Gold membership',
      'Fast-track 18+ identity & photo verification review',
      'Priority RSVP for Zirakpur & Chandigarh community events',
      'Read receipts & message archive controls',
      'Dedicated grievance & support priority',
    ],
  },
];

export const CITIES_DATA: CityInfoRecord[] = [
  {
    slug: 'zirakpur',
    name: 'Zirakpur',
    state: 'Punjab · Tricity Corridor',
    description:
      'Zirakpur connects Chandigarh, Panchkula, and Mohali with vibrant cafés along VIP Road, Baltana, Peer Muchalla, and the Ambala Highway.',
    highlights: [
      'VIP Road café culture & evening promenades',
      'Peer Muchalla & Baltana residential communities',
      'Easy weekend drives toward Chandigarh & Kasauli',
    ],
  },
  {
    slug: 'chandigarh',
    name: 'Chandigarh',
    state: 'Union Territory · Tricity',
    description:
      'Known for tree-lined sectors, Sukhna Lake walks, and Sector 17 plazas — just 15 minutes from Zirakpur.',
    highlights: [
      'Sukhna Lake & Rock Garden public meetups',
      'Sector 7, 17 & 35 cafés and bookshops',
      'Safe well-lit civic spaces for first dates',
    ],
  },
  {
    slug: 'mohali',
    name: 'Mohali',
    state: 'Punjab · Tricity',
    description:
      'A growing hub of young professionals, parks, and modern dining lounges across Phase 3B2, Sector 70, and Airport Road.',
    highlights: [
      'Airport Road & VR Punjab dining spaces',
      'Calm residential parks for daytime coffee walks',
      'Direct connectivity to Zirakpur & Chandigarh',
    ],
  },
];

export const BLOG_POSTS: BlogPostRecord[] = [
  {
    slug: 'first-date-safety-in-zirakpur',
    title: 'Choosing Safe, Calm Public Spaces for a First Meeting in Zirakpur',
    excerpt:
      'Practical tips for picking well-lit cafés, sharing an expiring check-in plan with a trusted friend, and keeping personal boundaries clear.',
    category: 'Safety Guide',
    publishedAt: 'December 2026',
    readTime: '4 min read',
    body: [
      'Meeting someone in person after connecting online works best when both people feel unhurried and comfortable. Always choose a familiar public space during daytime or early evening hours—such as a busy café along VIP Road or a well-lit plaza near Chandigarh.',
      'Before heading out, use the Cashoopay-Service Date Safety Planner to record your venue, time, and a trusted contact. You can generate an expiring share link that lets a friend or family member know when you arrive and when you check in safely afterward.',
      'Keep your private home address, financial details, and identity documents private. Genuine connections respect steady pacing and clear personal boundaries.',
    ],
  },
  {
    slug: 'meaningful-conversations-beyond-small-talk',
    title: 'Moving Beyond Small Talk: Prompts That Spark Honest Conversation',
    excerpt:
      'How open-ended questions about weekend rhythms, values, and communication habits lead to stronger compatibility.',
    category: 'Relationships',
    publishedAt: 'November 2026',
    readTime: '3 min read',
    body: [
      'Generic greetings rarely tell you whether two people share the same outlook on everyday life. Instead of one-word openers, respond to a specific prompt or shared interest on someone’s profile.',
      'Cashoopay-Service calculates compatibility strictly from your real questionnaire responses—communication style, weekend pace, relationship pace, and core values—so you can see why two profiles align without guesswork.',
      'Whether you connect inside Cashoopay-Service chat, on Telegram, or over a voice call, clear and respectful communication builds trust from the very first conversation.',
    ],
  },
  {
    slug: 'understanding-dpdp-privacy-and-consent',
    title: 'How Consent, 18+ Verification, and Data Controls Work on Cashoopay-Service',
    excerpt:
      'An overview of how member privacy, age eligibility enforcement, and instant export or deletion requests protect your account.',
    category: 'Privacy & Trust',
    publishedAt: 'November 2026',
    readTime: '5 min read',
    body: [
      'Cashoopay-Service is strictly an 18+ platform. Server-side date-of-birth checks prevent underage account creation, and profile verification reviews confirm identity and photo authenticity.',
      'Under our privacy standards aligned with India’s Digital Personal Data Protection principles, you remain in control of your personal records. You can download a complete export of your account data or initiate account deletion directly from your Privacy & Data Settings.',
      'Essential safety features—including blocking, reporting, unmatching, and Date Safety check-ins—are always free for every member regardless of subscription tier.',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Are all profiles on Cashoopay-Service 18+ verified?',
    a: 'Yes. Every account registration undergoes strict server-side 18+ date-of-birth validation, and curated profiles go through identity, photo consent, and moderation checks.',
  },
  {
    q: 'How do Telegram and Calling connections work on profiles?',
    a: 'Every profile features direct Telegram Channel and Calling (+919728199145) buttons that open Telegram or your device phone dialer immediately when clicked, alongside in-app likes, matches, and private messaging.',
  },
  {
    q: 'Are safety features free for all members?',
    a: 'Yes. Blocking, reporting, unmatching, Date Safety plans, trusted contact check-ins, and privacy export/deletion are 100% free and never locked behind paid tiers.',
  },
  {
    q: 'How is the compatibility score calculated?',
    a: 'Compatibility is calculated transparently from your actual 4-part questionnaire answers (communication style, weekend pace, relationship pace, and values priority). We explain matching factors clearly and never fabricate relationship guarantees.',
  },
  {
    q: 'How can I export or delete my personal data?',
    a: 'Visit Settings -> Privacy & Data while signed in to download a JSON export of your account records or permanently delete your account and associated personal data.',
  },
];

export function computeCompatibility(
  a?: CompatibilityAnswers,
  b?: CompatibilityAnswers
): { score: number; factors: string[] } {
  if (!a || !b) {
    return {
      score: 0,
      factors: ['Complete your compatibility questionnaire in Onboarding to compare answers'],
    };
  }
  const factors: string[] = [];
  let matches = 0;

  if (a.communicationStyle === b.communicationStyle) {
    matches += 1;
    factors.push(`Shared communication style: ${a.communicationStyle}`);
  }
  if (a.weekendPace === b.weekendPace) {
    matches += 1;
    factors.push(`Aligned weekend pace: ${a.weekendPace}`);
  }
  if (a.relationshipPace === b.relationshipPace) {
    matches += 1;
    factors.push(`Same relationship pace: ${a.relationshipPace}`);
  }
  if (a.valuesPriority === b.valuesPriority) {
    matches += 1;
    factors.push(`Shared core value: ${a.valuesPriority}`);
  }

  if (factors.length === 0) {
    factors.push('Complementary perspectives across communication and lifestyle preferences');
  }

  const score = Math.round(40 + (matches / 4) * 60);
  return { score, factors };
}
