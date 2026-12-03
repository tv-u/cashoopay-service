export type LanguageCode = 'en' | 'hi' | 'pa';

export type ProfileStatus = 'PUBLISHED' | 'DRAFT' | 'UNDER_REVIEW' | 'HIDDEN';
export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type RelationshipIntention =
  | 'Long-term Relationship'
  | 'Meaningful Relationship'
  | 'Dating & Friendship'
  | 'Friendship First';

export interface CompatibilityAnswers {
  communicationStyle: 'Daily deep talks' | 'Balanced check-ins' | 'Spontaneous plans';
  weekendPace: 'Long drives & cafés' | 'Quiet cozy evening' | 'Cultural events & music';
  relationshipPace: 'Take it slow & steady' | 'Natural chemistry' | 'Intentional & clear';
  valuesPriority: 'Trust & honesty' | 'Shared humor & warmth' | 'Mutual ambition';
}

export interface ProfilePrompt {
  question: string;
  answer: string;
}

export interface ProfileRecord {
  id: string;
  serial: number;
  username: string;
  displayName: string;
  age: number | null;
  ageLabel: string;
  city: string;
  locality: string;
  sourceNote?: string;
  photoUrl: string;
  galleryPhotos: string[];
  bio: string;
  interests: string[];
  languages: string[];
  intention: RelationshipIntention;
  prompts: ProfilePrompt[];
  questionnaire: CompatibilityAnswers;
  status: ProfileStatus;
  verificationStatus: VerificationStatus;
  draftChecklist: {
    memberConsent: boolean;
    age18Verified: boolean;
    photoRightsConfirmed: boolean;
    locationConfirmed: boolean;
    bioApproved: boolean;
    moderationApproved: boolean;
  };
  telegramHandle: string;
  telegramUrl: string;
  phoneNumber: string;
  telUrl: string;
  ownerUserId: string | null;
  isFeatured: boolean;
  openToMatch: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccount {
  id: string;
  email: string;
  username: string;
  displayName: string;
  dob: string;
  age: number;
  gender: string;
  lookingFor: string;
  city: string;
  locality: string;
  bio: string;
  photoUrl: string;
  interests: string[];
  languages: string[];
  intention: RelationshipIntention;
  prompts: ProfilePrompt[];
  questionnaire: CompatibilityAnswers;
  onboardingStep: number;
  onboardingCompleted: boolean;
  emailVerified: boolean;
  phoneNumber: string;
  phoneVerified: boolean;
  verificationStatus: VerificationStatus;
  membershipTier: 'Free' | 'Gold' | 'Platinum';
  privacySettings: {
    showAge: boolean;
    showCityOnly: boolean;
    allowContactShareAfterMatch: boolean;
    discoverable: boolean;
  };
  consents: {
    age18Confirmed: boolean;
    termsAcceptedAt: string;
    privacyAcceptedAt: string;
    analyticsConsent: boolean;
  };
  role: 'member' | 'admin';
  suspended: boolean;
  createdAt: string;
}

export type PublicMemberSummary = Omit<
  UserAccount,
  'email' | 'dob' | 'phoneNumber'
>;

export interface LikeRecord {
  id: string;
  fromUserId: string;
  toProfileId: string;
  createdAt: string;
}

export interface PassRecord {
  id: string;
  fromUserId: string;
  toProfileId: string;
  createdAt: string;
}

export interface SavedProfileRecord {
  id: string;
  userId: string;
  profileId: string;
  createdAt: string;
}

export interface BlockedRecord {
  id: string;
  userId: string;
  targetProfileId: string;
  reason?: string;
  createdAt: string;
}

export interface MatchRecord {
  id: string;
  userId: string;
  profileId: string;
  compatibilityScore: number;
  compatibilityFactors: string[];
  status: 'ACTIVE' | 'UNMATCHED';
  createdAt: string;
}

export interface MessageReaction {
  userId: string;
  emoji: string;
}

export interface MessageRecord {
  id: string;
  matchId: string;
  senderId: string;
  senderType: 'member' | 'profile';
  text: string;
  attachment?: {
    name: string;
    mimeType: string;
    size: number;
    dataUrl: string;
  };
  replyToMessageId?: string;
  reactions: MessageReaction[];
  readAt: string | null;
  createdAt: string;
}

export interface StoryRecord {
  id: string;
  profileId: string;
  authorName: string;
  authorPhoto: string;
  caption: string;
  city: string;
  mediaUrl: string;
  viewCount: number;
  reactions: { emoji: string; count: number }[];
  createdAt: string;
  expiresAt: string;
}

export interface EventRecord {
  id: string;
  slug: string;
  title: string;
  city: string;
  venue: string;
  dateTime: string;
  description: string;
  capacity: number;
  rsvpUserIds: string[];
  checkedInUserIds: string[];
  createdBy: string;
  status: 'UPCOMING' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
}

export interface VerificationRequestRecord {
  id: string;
  userId: string;
  displayName: string;
  documentType: 'Aadhaar (Masked)' | 'Passport' | 'Driving Licence' | 'Selfie Liveness';
  note: string;
  selfieSubmitted: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  reporterId: string;
  targetProfileId: string;
  targetType: 'profile' | 'photo' | 'message' | 'story';
  category: 'Spam' | 'Impersonation' | 'Harassment' | 'Commercial Solicitation' | 'Inappropriate Content';
  details: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'ACTION_TAKEN' | 'REJECTED' | 'APPEALED' | 'CLOSED';
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatePlanRecord {
  id: string;
  userId: string;
  matchProfileName: string;
  venue: string;
  city: string;
  dateTime: string;
  trustedContactName: string;
  trustedContactPhone: string;
  shareToken: string;
  shareExpiresAt: string;
  checkedInSafe: boolean;
  createdAt: string;
}

export interface TrustedContactRecord {
  id: string;
  userId: string;
  name: string;
  relationship: string;
  phone: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
}

export interface PrivacyRequestRecord {
  id: string;
  userId: string;
  type: 'EXPORT' | 'DELETE';
  status: 'COMPLETED' | 'PENDING';
  createdAt: string;
}

export interface AdminAuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export interface ContactClickEvent {
  id: string;
  profileId: string;
  channel: 'telegram' | 'call';
  createdAt: string;
}

export interface BlogPostRecord {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readTime: string;
  body: string[];
}

export interface CityInfoRecord {
  slug: string;
  name: string;
  state: string;
  description: string;
  highlights: string[];
}
