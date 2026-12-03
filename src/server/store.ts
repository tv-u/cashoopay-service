import fs from 'node:fs';
import path from 'node:path';
import { PDF_PROFILES } from '../shared/pdfProfiles.ts';
import type {
  AdminAuditLog,
  BlockedRecord,
  ContactClickEvent,
  DatePlanRecord,
  EventRecord,
  LikeRecord,
  MatchRecord,
  MessageRecord,
  NotificationRecord,
  PassRecord,
  PrivacyRequestRecord,
  ProfileRecord,
  ReportRecord,
  SavedProfileRecord,
  StoryRecord,
  SupportTicketRecord,
  TrustedContactRecord,
  UserAccount,
  VerificationRequestRecord,
} from '../shared/types.ts';

export interface StoredUser extends UserAccount {
  passwordHash: string;
  passwordSalt: string;
}

export interface DatabaseState {
  adminCredential: {
    passwordHash: string;
    passwordSalt: string;
    claimedAt: string;
  } | null;
  users: StoredUser[];
  profiles: ProfileRecord[];
  likes: LikeRecord[];
  passes: PassRecord[];
  savedProfiles: SavedProfileRecord[];
  blocked: BlockedRecord[];
  matches: MatchRecord[];
  messages: MessageRecord[];
  stories: StoryRecord[];
  events: EventRecord[];
  verificationRequests: VerificationRequestRecord[];
  reports: ReportRecord[];
  datePlans: DatePlanRecord[];
  trustedContacts: TrustedContactRecord[];
  notifications: NotificationRecord[];
  supportTickets: SupportTicketRecord[];
  privacyRequests: PrivacyRequestRecord[];
  auditLogs: AdminAuditLog[];
  contactClicks: ContactClickEvent[];
  settings: {
    siteName: string;
    maintenanceMode: boolean;
    requireModerationBeforePublish: boolean;
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'Cashoopay-Service.db.json');

function buildInitialStories(): StoryRecord[] {
  const now = Date.now();
  const in24h = new Date(now + 24 * 60 * 60 * 1000).toISOString();
  const created = new Date(now - 30 * 60 * 1000).toISOString();
  const p1 = PDF_PROFILES[0];
  const p2 = PDF_PROFILES[1];
  const p4 = PDF_PROFILES[3];
  const p14 = PDF_PROFILES[13];
  return [
    {
      id: 'story-01',
      profileId: p1.id,
      authorName: p1.displayName,
      authorPhoto: p1.photoUrl,
      caption: 'Evening chai near VIP Road, Zirakpur. Say hello if you enjoy long music chats.',
      city: p1.locality,
      mediaUrl: p1.photoUrl,
      viewCount: 0,
      reactions: [{ emoji: '❤️', count: 0 }, { emoji: '☕', count: 0 }],
      createdAt: created,
      expiresAt: in24h,
    },
    {
      id: 'story-02',
      profileId: p2.id,
      authorName: p2.displayName,
      authorPhoto: p2.photoUrl,
      caption: 'Planning a sunset long drive from Baltana toward the hills.',
      city: p2.locality,
      mediaUrl: p2.photoUrl,
      viewCount: 0,
      reactions: [{ emoji: '✨', count: 0 }, { emoji: '🚗', count: 0 }],
      createdAt: created,
      expiresAt: in24h,
    },
    {
      id: 'story-04',
      profileId: p4.id,
      authorName: p4.displayName,
      authorPhoto: p4.photoUrl,
      caption: 'Weekend playlist on repeat near Ambala Highway.',
      city: p4.locality,
      mediaUrl: p4.photoUrl,
      viewCount: 0,
      reactions: [{ emoji: '🎵', count: 0 }, { emoji: '😊', count: 0 }],
      createdAt: created,
      expiresAt: in24h,
    },
    {
      id: 'story-14',
      profileId: p14.id,
      authorName: p14.displayName,
      authorPhoto: p14.photoUrl,
      caption: 'Looking for genuine conversations and respectful weekend plans.',
      city: p14.locality,
      mediaUrl: p14.photoUrl,
      viewCount: 0,
      reactions: [{ emoji: '👋', count: 0 }, { emoji: '❤️', count: 0 }],
      createdAt: created,
      expiresAt: in24h,
    },
  ];
}

function buildInitialEvents(): EventRecord[] {
  return [
    {
      id: 'evt-zirakpur-coffee',
      slug: 'zirakpur-vip-road-coffee-mixer',
      title: 'Zirakpur Verified Members Coffee Evening',
      city: 'Zirakpur',
      venue: 'VIP Road Courtyard Lounge, Zirakpur',
      dateTime: '2026-12-19T17:30:00.000Z',
      description:
        'A calm, moderated early-evening coffee gathering for 18+ verified Cashoopay-Service members in Zirakpur and Tricity.',
      capacity: 30,
      rsvpUserIds: [],
      checkedInUserIds: [],
      createdBy: 'Cashoopay-Service Community Team',
      status: 'UPCOMING',
      createdAt: '2026-12-03T08:00:00.000Z',
    },
    {
      id: 'evt-chandigarh-lake-walk',
      slug: 'tricity-weekend-book-and-chai-social',
      title: 'Tricity Weekend Book & Chai Social',
      city: 'Chandigarh',
      venue: 'Sector 17 Heritage Plaza Pavilion, Chandigarh',
      dateTime: '2026-12-27T11:00:00.000Z',
      description:
        'Daytime conversation mixer focused on books, travel stories, and genuine friendship building in a public setting.',
      capacity: 40,
      rsvpUserIds: [],
      checkedInUserIds: [],
      createdBy: 'Cashoopay-Service Community Team',
      status: 'UPCOMING',
      createdAt: '2026-12-03T08:00:00.000Z',
    },
  ];
}

function createSeedState(): DatabaseState {
  return {
    adminCredential: null,
    users: [],
    profiles: PDF_PROFILES.map((p) => ({ ...p })),
    likes: [],
    passes: [],
    savedProfiles: [],
    blocked: [],
    matches: [],
    messages: [],
    stories: buildInitialStories(),
    events: buildInitialEvents(),
    verificationRequests: [],
    reports: [],
    datePlans: [],
    trustedContacts: [],
    notifications: [],
    supportTickets: [],
    privacyRequests: [],
    auditLogs: [],
    contactClicks: [],
    settings: {
      siteName: 'Cashoopay-Service',
      maintenanceMode: false,
      requireModerationBeforePublish: true,
    },
  };
}

let dbCache: DatabaseState | null = null;

export function getDb(): DatabaseState {
  if (dbCache) return dbCache;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseState;
      // Ensure all 14 PDF profiles remain present and carry exact Telegram/Call contact config
      const existingById = new Map(parsed.profiles.map((p) => [p.id, p]));
      for (const pdfP of PDF_PROFILES) {
        if (!existingById.has(pdfP.id)) {
          parsed.profiles.push({ ...pdfP });
        } else {
          const cur = existingById.get(pdfP.id)!;
          cur.telegramHandle = pdfP.telegramHandle;
          cur.telegramUrl = pdfP.telegramUrl;
          cur.phoneNumber = pdfP.phoneNumber;
          cur.telUrl = pdfP.telUrl;
        }
      }
      dbCache = parsed;
      return dbCache;
    } catch {
      // Fallback to fresh seed if corrupted
    }
  }
  dbCache = createSeedState();
  saveDb();
  return dbCache;
}

export function saveDb(): void {
  if (!dbCache) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(dbCache, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}
