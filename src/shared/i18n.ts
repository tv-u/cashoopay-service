import type { LanguageCode } from './types.ts';

export interface TranslationBundle {
  brand: string;
  tagline: string;
  navDiscover: string;
  navMatches: string;
  navEvents: string;
  navSafety: string;
  navMembership: string;
  joinNow: string;
  myProfile: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  featuredHeading: string;
  featuredSubheading: string;
  telegramBtn: string;
  callBtn: string;
  likeBtn: string;
  likedBtn: string;
  saveBtn: string;
  viewProfileBtn: string;
  howItWorksTitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  step4Title: string;
  step4Desc: string;
  trustHeading: string;
  trustSubheading: string;
  citiesHeading: string;
  faqHeading: string;
  ageNotice: string;
  confirm18Btn: string;
  signIn: string;
  signOut: string;
  allProfilesCountLabel: string;
  searchPlaceholder: string;
  filterAllCities: string;
  filterAllLanguages: string;
  filterAllIntentions: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    brand: 'MilanMatch',
    tagline: 'Real People. Genuine Connections.',
    navDiscover: 'Discover',
    navMatches: 'Matches',
    navEvents: 'Events',
    navSafety: 'Safety',
    navMembership: 'Membership',
    joinNow: 'Join Free',
    myProfile: 'My Profile',
    heroTitle: 'Meet Verified Adults Around Zirakpur With Clear Intentions.',
    heroSubtitle:
      'An 18+ Indian relationship and dating platform built around verified profiles, thoughtful compatibility, and direct Telegram or phone calling connections.',
    heroPrimaryCta: 'Browse Profiles',
    heroSecondaryCta: 'Create Account',
    featuredHeading: 'Curated Profiles in Zirakpur',
    featuredSubheading:
      'Every profile connects directly via our Telegram Channel and Phone Calling (+919728199145), alongside private mutual-match messaging.',
    telegramBtn: 'Telegram',
    callBtn: 'Call Now',
    likeBtn: 'Like',
    likedBtn: 'Liked',
    saveBtn: 'Save',
    viewProfileBtn: 'View Profile',
    howItWorksTitle: 'How MilanMatch Works',
    step1Title: '01. Create Your 18+ Profile',
    step1Desc: 'Register with server-verified age confirmation, intentions, and compatibility preferences.',
    step2Title: '02. Discover Verified Members',
    step2Desc: 'Filter by city, locality, languages, and relationship goals without noise or clutter.',
    step3Title: '03. Match or Connect Directly',
    step3Desc: 'Send a mutual like to unlock private chat, or reach out directly via Telegram or Call.',
    step4Title: '04. Meet Safely in Public Spaces',
    step4Desc: 'Use free Date Safety plans, trusted contact check-ins, and moderation tools anytime.',
    trustHeading: 'Built on Consent, Verification, and Free Safety Tools',
    trustSubheading:
      'Essential blocking, reporting, date safety check-ins, and privacy controls are free for every member.',
    citiesHeading: 'Active Communities Across Tricity',
    faqHeading: 'Frequently Asked Questions',
    ageNotice: 'MilanMatch is strictly for consenting adults aged 18 and older.',
    confirm18Btn: 'I Confirm I am 18+',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    allProfilesCountLabel: 'profiles ready to connect',
    searchPlaceholder: 'Search by name, locality, or interest...',
    filterAllCities: 'All Localities',
    filterAllLanguages: 'All Languages',
    filterAllIntentions: 'All Intentions',
  },
  hi: {
    brand: 'MilanMatch',
    tagline: 'असली लोग. सच्चे रिश्ते.',
    navDiscover: 'खोजें',
    navMatches: 'मैच',
    navEvents: 'इवेंट्स',
    navSafety: 'सुरक्षा',
    navMembership: 'सदस्यता',
    joinNow: 'जुड़ें',
    myProfile: 'मेरी प्रोफ़ाइल',
    heroTitle: 'ज़िरकपुर के आसपास सत्यापित वयस्कों से सच्चे इरादों के साथ मिलें।',
    heroSubtitle:
      '18+ भारतीय डेटिंग और रिलेशनशिप प्लेटफ़ॉर्म — सत्यापित प्रोफ़ाइल, संगतता प्रश्नोत्तरी और सीधे टेलीग्राम व कॉलिंग संपर्क के साथ।',
    heroPrimaryCta: 'प्रोफ़ाइल देखें',
    heroSecondaryCta: 'खाता बनाएं',
    featuredHeading: 'ज़िरकपुर की चुनिंदा प्रोफ़ाइल्स',
    featuredSubheading:
      'प्रत्येक प्रोफ़ाइल सीधे हमारे टेलीग्राम चैनल और फ़ोन कॉल (+919728199145) से जुड़ी है, साथ ही म्यूचुअल मैच चैट की सुविधा भी है।',
    telegramBtn: 'टेलीग्राम',
    callBtn: 'कॉल करें',
    likeBtn: 'पसंद',
    likedBtn: 'पसंद किया',
    saveBtn: 'सेव करें',
    viewProfileBtn: 'प्रोफ़ाइल देखें',
    howItWorksTitle: 'MilanMatch कैसे काम करता है',
    step1Title: '01. अपनी 18+ प्रोफ़ाइल बनाएं',
    step1Desc: 'आयु सत्यापन, भाषा और रिलेशनशिप प्राथमिकताओं के साथ पंजीकरण करें।',
    step2Title: '02. सत्यापित सदस्य खोजें',
    step2Desc: 'शहर, क्षेत्र, भाषा और पसंद के अनुसार आसानी से फ़िल्टर करें।',
    step3Title: '03. मैच करें या सीधे जुड़ें',
    step3Desc: 'निजी चैट के लिए लाइक भेजें या सीधे टेलीग्राम और कॉल से बात शुरू करें।',
    step4Title: '04. सुरक्षित सार्वजनिक स्थानों पर मिलें',
    step4Desc: 'निःशुल्क डेट सेफ्टी प्लान, विश्वसनीय संपर्क चेक-इन और रिपोर्टिंग टूल का उपयोग करें।',
    trustHeading: 'सहमति, सत्यापन और निःशुल्क सुरक्षा पर आधारित',
    trustSubheading:
      'ब्लॉक करना, रिपोर्ट करना, डेट सेफ्टी चेक-इन और प्राइवेसी कंट्रोल हर सदस्य के लिए निःशुल्क हैं।',
    citiesHeading: 'ट्राईसिटी के सक्रिय समुदाय',
    faqHeading: 'अक्सर पूछे जाने वाले प्रश्न',
    ageNotice: 'MilanMatch केवल 18 वर्ष और उससे अधिक आयु के वयस्कों के लिए है।',
    confirm18Btn: 'मैं 18+ वर्ष का हूँ',
    signIn: 'साइन इन',
    signOut: 'लॉग आउट',
    allProfilesCountLabel: 'प्रोफ़ाइल जुड़ने के लिए तैयार',
    searchPlaceholder: 'नाम, क्षेत्र या रुचि से खोजें...',
    filterAllCities: 'सभी क्षेत्र',
    filterAllLanguages: 'सभी भाषाएँ',
    filterAllIntentions: 'सभी उद्देश्य',
  },
  pa: {
    brand: 'MilanMatch',
    tagline: 'ਅਸਲੀ ਲੋਕ. ਸੱਚੇ ਰਿਸ਼ਤੇ.',
    navDiscover: 'ਖੋਜੋ',
    navMatches: 'ਮੈਚ',
    navEvents: 'ਇਵੈਂਟਸ',
    navSafety: 'ਸੁਰੱਖਿਆ',
    navMembership: 'ਮੈਂਬਰਸ਼ਿਪ',
    joinNow: 'ਸ਼ਾਮਲ ਹੋਵੋ',
    myProfile: 'ਮੇਰੀ ਪ੍ਰੋਫ਼ਾਈਲ',
    heroTitle: 'ਜ਼ੀਰਕਪੁਰ ਦੇ ਨੇੜੇ ਤਸਦੀਕਸ਼ੁਦਾ ਬਾਲਗਾਂ ਨਾਲ ਸੱਚੇ ਇਰਾਦੇ ਨਾਲ ਮਿਲੋ।',
    heroSubtitle:
      '18+ ਭਾਰਤੀ ਡੇਟਿੰਗ ਅਤੇ ਰਿਸ਼ਤਾ ਪਲੇਟਫ਼ਾਰਮ — ਤਸਦੀਕਸ਼ੁਦਾ ਪ੍ਰੋਫ਼ਾਈਲਾਂ, ਅਨੁਕੂਲਤਾ ਅਤੇ ਸਿੱਧੇ ਟੈਲੀਗ੍ਰਾਮ ਤੇ ਕਾਲਿੰਗ ਕਨੈਕਸ਼ਨ ਦੇ ਨਾਲ।',
    heroPrimaryCta: 'ਪ੍ਰੋਫ਼ਾਈਲਾਂ ਦੇਖੋ',
    heroSecondaryCta: 'ਖਾਤਾ ਬਣਾਓ',
    featuredHeading: 'ਜ਼ੀਰਕਪੁਰ ਦੀਆਂ ਖ਼ਾਸ ਪ੍ਰੋਫ਼ਾਈਲਾਂ',
    featuredSubheading:
      'ਹਰ ਪ੍ਰੋਫ਼ਾਈਲ ਸਿੱਧਾ ਸਾਡੇ ਟੈਲੀਗ੍ਰਾਮ ਚੈਨਲ ਅਤੇ ਫ਼ੋਨ ਕਾਲ (+919728199145) ਨਾਲ ਜੁੜੀ ਹੈ।',
    telegramBtn: 'ਟੈਲੀਗ੍ਰਾਮ',
    callBtn: 'ਕਾਲ ਕਰੋ',
    likeBtn: 'ਪਸੰਦ',
    likedBtn: 'ਪਸੰਦ ਕੀਤਾ',
    saveBtn: 'ਸੇਵ ਕਰੋ',
    viewProfileBtn: 'ਪ੍ਰੋਫ਼ਾਈਲ ਦੇਖੋ',
    howItWorksTitle: 'MilanMatch ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ',
    step1Title: '01. ਆਪਣੀ 18+ ਪ੍ਰੋਫ਼ਾਈਲ ਬਣਾਓ',
    step1Desc: 'ਉਮਰ ਦੀ ਪੁਸ਼ਟੀ, ਭਾਸ਼ਾ ਅਤੇ ਪਸੰਦਾਂ ਨਾਲ ਰਜਿਸਟਰ ਕਰੋ।',
    step2Title: '02. ਤਸਦੀਕਸ਼ੁਦਾ ਮੈਂਬਰ ਖੋਜੋ',
    step2Desc: 'ਇਲਾਕੇ, ਭਾਸ਼ਾ ਅਤੇ ਇਰਾਦੇ ਅਨੁਸਾਰ ਆਸਾਨੀ ਨਾਲ ਫਿਲਟਰ ਕਰੋ।',
    step3Title: '03. ਮੈਚ ਕਰੋ ਜਾਂ ਸਿੱਧਾ ਜੁੜੋ',
    step3Desc: 'ਨਿੱਜੀ ਚੈਟ ਲਈ ਲਾਈਕ ਕਰੋ ਜਾਂ ਸਿੱਧਾ ਟੈਲੀਗ੍ਰਾਮ ਤੇ ਕਾਲ ਰਾਹੀਂ ਗੱਲ ਕਰੋ।',
    step4Title: '04. ਸੁਰੱਖਿਅਤ ਜਨਤਕ ਥਾਵਾਂ ਤੇ ਮਿਲੋ',
    step4Desc: 'ਮੁਫ਼ਤ ਡੇਟ ਸੇਫਟੀ ਪਲਾਨ ਅਤੇ ਭਰੋਸੇਮੰਦ ਸੰਪਰਕ ਚੈੱਕ-ਇਨ ਵਰਤੋ।',
    trustHeading: 'ਸਹਿਮਤੀ, ਤਸਦੀਕ ਅਤੇ ਮੁਫ਼ਤ ਸੁਰੱਖਿਆ ਤੇ ਆਧਾਰਿਤ',
    trustSubheading:
      'ਬਲਾਕ, ਰਿਪੋਰਟ, ਡੇਟ ਸੇਫਟੀ ਚੈੱਕ-ਇਨ ਅਤੇ ਪ੍ਰਾਈਵੇਸੀ ਕੰਟਰੋਲ ਹਰ ਮੈਂਬਰ ਲਈ ਬਿਲਕੁਲ ਮੁਫ਼ਤ ਹਨ।',
    citiesHeading: 'ਟ੍ਰਾਈਸਿਟੀ ਦੇ ਸਰਗਰਮ ਭਾਈਚਾਰੇ',
    faqHeading: 'ਆਮ ਪੁੱਛੇ ਜਾਣ ਵਾਲੇ ਸਵਾਲ',
    ageNotice: 'MilanMatch ਸਿਰਫ਼ 18 ਸਾਲ ਜਾਂ ਇਸ ਤੋਂ ਵੱਧ ਉਮਰ ਦੇ ਬਾਲਗਾਂ ਲਈ ਹੈ।',
    confirm18Btn: 'ਮੈਂ 18+ ਸਾਲ ਦਾ ਹਾਂ',
    signIn: 'ਸਾਈਨ ਇਨ',
    signOut: 'ਲੌਗ ਆਉਟ',
    allProfilesCountLabel: 'ਪ੍ਰੋਫ਼ਾਈਲਾਂ ਜੁੜਨ ਲਈ ਤਿਆਰ',
    searchPlaceholder: 'ਨਾਮ, ਇਲਾਕਾ ਜਾਂ ਸ਼ੌਕ ਲਿਖੋ...',
    filterAllCities: 'ਸਾਰੇ ਇਲਾਕੇ',
    filterAllLanguages: 'ਸਾਰੀਆਂ ਭਾਸ਼ਾਵਾਂ',
    filterAllIntentions: 'ਸਾਰੇ ਇਰਾਦੇ',
  },
};
