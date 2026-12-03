import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  ADMIN_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  calculateAgeFromDob,
  clearAuthCookie,
  getAuthenticatedUser,
  hashPassword,
  isAdminRequest,
  requireAdminAuth,
  requireMemberAuth,
  sanitizeUser,
  setAuthCookie,
  signSessionToken,
  verifyPassword,
} from './src/server/auth.ts';
import { getDb, saveDb, type StoredUser } from './src/server/store.ts';
import { computeCompatibility } from './src/shared/content.ts';
import { PLATFORM_CONTACT } from './src/shared/pdfProfiles.ts';
import type { ProfileRecord } from './src/shared/types.ts';

const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = path.resolve(process.cwd(), 'dist');

// Simple in-memory rate limiter for auth & contact routes
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxHits: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'local'}:${req.path}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxHits) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

// Verify Origin / custom header on cookie-authenticated state-changing calls
function csrfOriginGuard(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const hasRequestedWith = req.headers['x-requested-with'] === 'Cashoopay-Service';
  const hasBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (hasRequestedWith || hasBearer) {
    next();
    return;
  }
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }
  // Allow sendBeacon / contact-click analytics cleanly
  if (req.path === '/api/contact-click') {
    next();
    return;
  }
  res.status(403).json({ error: 'Invalid request origin' });
}

function addAuditLog(actor: string, action: string, target: string, details: string): void {
  const db = getDb();
  db.auditLogs.unshift({
    id: `audit-${crypto.randomUUID()}`,
    actor,
    action,
    target,
    details,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs.length = 500;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '4mb' }));
  app.use('/api', csrfOriginGuard);

  // --- Health & Integration Readiness ---
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      integrations: {
        paymentsConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
        turnConfigured: Boolean(process.env.TURN_SERVER_URL),
        emailOtpConfigured: Boolean(process.env.SMTP_HOST || process.env.RESEND_API_KEY),
      },
      contact: PLATFORM_CONTACT,
    });
  });

  // --- Public & Discovery Profiles (Strictly from PDF profiles + published user profiles) ---
  app.get('/api/profiles', (req, res) => {
    const db = getDb();
    const user = getAuthenticatedUser(req);
    const admin = isAdminRequest(req);
    const includeAll = req.query.includeAll === 'true' && admin.ok;

    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim().toLowerCase() : '';
    const language = typeof req.query.language === 'string' ? req.query.language.trim().toLowerCase() : '';
    const intention = typeof req.query.intention === 'string' ? req.query.intention.trim() : '';
    const verifiedOnly = req.query.verifiedOnly === 'true';
    const minAge = req.query.minAge ? Number(req.query.minAge) : null;
    const maxAge = req.query.maxAge ? Number(req.query.maxAge) : null;

    const blockedIds = user
      ? new Set(db.blocked.filter((b) => b.userId === user.id).map((b) => b.targetProfileId))
      : new Set<string>();

    let list = db.profiles.filter((p) => {
      if (!includeAll && p.status !== 'PUBLISHED') return false;
      if (blockedIds.has(p.id)) return false;
      if (verifiedOnly && p.verificationStatus !== 'VERIFIED') return false;
      if (city && city !== 'all') {
        const locMatch = p.city.toLowerCase().includes(city) || p.locality.toLowerCase().includes(city);
        if (!locMatch) return false;
      }
      if (language && language !== 'all') {
        if (!p.languages.some((l) => l.toLowerCase() === language)) return false;
      }
      if (intention && intention !== 'all') {
        if (p.intention !== intention) return false;
      }
      if (minAge !== null && !Number.isNaN(minAge) && p.age !== null && p.age < minAge) {
        return false;
      }
      if (maxAge !== null && !Number.isNaN(maxAge) && p.age !== null && p.age > maxAge) {
        return false;
      }
      if (search) {
        const hay = `${p.displayName} ${p.locality} ${p.bio} ${p.interests.join(' ')}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => a.serial - b.serial);

    const likedIds = user
      ? new Set(db.likes.filter((l) => l.fromUserId === user.id).map((l) => l.toProfileId))
      : new Set<string>();
    const savedIds = user
      ? new Set(db.savedProfiles.filter((s) => s.userId === user.id).map((s) => s.profileId))
      : new Set<string>();
    const matchByProfileId = user
      ? new Map(
          db.matches
            .filter((m) => m.userId === user.id && m.status === 'ACTIVE')
            .map((m) => [m.profileId, m.id])
        )
      : new Map<string, string>();

    const enriched = list.map((p) => ({
      ...p,
      compatibility: user ? computeCompatibility(user.questionnaire, p.questionnaire) : null,
      viewerState: user
        ? {
            liked: likedIds.has(p.id),
            saved: savedIds.has(p.id),
            matchId: matchByProfileId.get(p.id) || null,
          }
        : null,
    }));

    res.json({ profiles: enriched, total: enriched.length });
  });

  app.get('/api/profiles/:username', (req, res) => {
    const db = getDb();
    const user = getAuthenticatedUser(req);
    const admin = isAdminRequest(req);
    const profile = db.profiles.find(
      (p) => p.username === req.params.username || p.id === req.params.username
    );
    if (!profile || (profile.status !== 'PUBLISHED' && !admin.ok)) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    if (user && db.blocked.some((b) => b.userId === user.id && b.targetProfileId === profile.id)) {
      res.status(404).json({ error: 'Profile unavailable' });
      return;
    }
    const liked = user ? db.likes.some((l) => l.fromUserId === user.id && l.toProfileId === profile.id) : false;
    const saved = user
      ? db.savedProfiles.some((s) => s.userId === user.id && s.profileId === profile.id)
      : false;
    const match = user
      ? db.matches.find((m) => m.userId === user.id && m.profileId === profile.id && m.status === 'ACTIVE')
      : null;

    res.json({
      profile: {
        ...profile,
        compatibility: user ? computeCompatibility(user.questionnaire, profile.questionnaire) : null,
        viewerState: user ? { liked, saved, matchId: match?.id || null } : null,
      },
    });
  });

  app.post('/api/contact-click', rateLimit(60, 60_000), (req, res) => {
    const schema = z.object({
      profileId: z.string().min(1).max(80),
      channel: z.enum(['telegram', 'call']),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid contact click payload' });
      return;
    }
    const db = getDb();
    db.contactClicks.push({
      id: `clk-${crypto.randomUUID()}`,
      profileId: parsed.data.profileId,
      channel: parsed.data.channel,
      createdAt: new Date().toISOString(),
    });
    if (db.contactClicks.length > 2000) {
      db.contactClicks = db.contactClicks.slice(-2000);
    }
    saveDb();
    res.json({ ok: true });
  });

  // --- Authentication ---
  app.get('/api/auth/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.json({ user: null });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  app.post('/api/auth/register', rateLimit(15, 60_000), (req, res) => {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(8, 'Password must be at least 8 characters'),
      displayName: z.string().min(2).max(60),
      dob: z.string().min(8),
      gender: z.string().min(1).max(30),
      lookingFor: z.string().min(1).max(40),
      city: z.string().min(2).max(60),
      age18Confirmed: z.literal(true, { message: 'You must confirm you are 18 or older' }),
      termsAccepted: z.literal(true, { message: 'Please accept Terms and Privacy Policy' }),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data' });
      return;
    }

    const age = calculateAgeFromDob(parsed.data.dob);
    if (age === null || age < 18) {
      res.status(400).json({
        error: 'Registration rejected: Cashoopay-Service is strictly for adults aged 18 and older.',
      });
      return;
    }

    const db = getDb();
    const emailNorm = parsed.data.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === emailNorm)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(parsed.data.password);
    const baseUsername = parsed.data.displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'member';
    const username = `${baseUsername}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();

    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      email: emailNorm,
      username,
      displayName: parsed.data.displayName.trim(),
      dob: parsed.data.dob,
      age,
      gender: parsed.data.gender,
      lookingFor: parsed.data.lookingFor,
      city: parsed.data.city.trim(),
      locality: parsed.data.city.trim(),
      bio: '',
      photoUrl: '',
      interests: ['Music', 'Coffee Chats'],
      languages: ['English', 'Hindi'],
      intention: 'Meaningful Relationship',
      prompts: [
        { question: 'A weekend I enjoy', answer: '' },
        { question: 'What matters most in a connection', answer: '' },
      ],
      questionnaire: {
        communicationStyle: 'Balanced check-ins',
        weekendPace: 'Long drives & cafés',
        relationshipPace: 'Natural chemistry',
        valuesPriority: 'Trust & honesty',
      },
      onboardingStep: 2,
      onboardingCompleted: false,
      emailVerified: false,
      phoneNumber: '',
      phoneVerified: false,
      verificationStatus: 'UNVERIFIED',
      membershipTier: 'Free',
      privacySettings: {
        showAge: true,
        showCityOnly: true,
        allowContactShareAfterMatch: true,
        discoverable: true,
      },
      consents: {
        age18Confirmed: true,
        termsAcceptedAt: now,
        privacyAcceptedAt: now,
        analyticsConsent: true,
      },
      role: 'member',
      suspended: false,
      createdAt: now,
      passwordHash: hash,
      passwordSalt: salt,
    };

    db.users.push(newUser);
    db.notifications.unshift({
      id: `notif-${crypto.randomUUID()}`,
      userId: newUser.id,
      title: 'Welcome to Cashoopay-Service',
      body: 'Complete your 10-step onboarding profile and verification to personalize compatibility.',
      href: '/onboarding',
      read: false,
      createdAt: now,
    });
    saveDb();

    const token = signSessionToken({
      sub: newUser.id,
      role: 'member',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    setAuthCookie(res, req, SESSION_COOKIE_NAME, token);
    res.status(201).json({ user: sanitizeUser(newUser), token });
  });

  app.post('/api/auth/login', rateLimit(20, 60_000), (req, res) => {
    const schema = z.object({
      email: z.string().email(),
      password: z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid email and password are required.' });
      return;
    }

    const db = getDb();
    const emailNorm = parsed.data.email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === emailNorm);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (user.suspended) {
      res.status(403).json({ error: 'This account has been suspended by moderation. Contact support.' });
      return;
    }

    const token = signSessionToken({
      sub: user.id,
      role: 'member',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    setAuthCookie(res, req, SESSION_COOKIE_NAME, token);
    res.json({ user: sanitizeUser(user), token });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearAuthCookie(res, req, SESSION_COOKIE_NAME);
    res.json({ ok: true });
  });

  app.post('/api/auth/forgot-password', rateLimit(10, 60_000), (req, res) => {
    const schema = z.object({ email: z.string().email() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const emailConfigured = Boolean(process.env.SMTP_HOST || process.env.RESEND_API_KEY);
    res.json({
      ok: true,
      emailConfigured,
      message: emailConfigured
        ? 'If an account matches this email, password reset instructions have been dispatched.'
        : 'Email delivery provider is not configured on this preview server; contact support or register a fresh test account.',
    });
  });

  app.post('/api/auth/verify-email', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    user.emailVerified = true;
    saveDb();
    res.json({ user: sanitizeUser(user) });
  });

  app.post('/api/auth/verify-phone', requireMemberAuth, (req, res) => {
    const schema = z.object({
      phoneNumber: z.string().min(8).max(20),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Enter a valid phone number.' });
      return;
    }
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    user.phoneNumber = parsed.data.phoneNumber.trim();
    user.phoneVerified = true;
    saveDb();
    res.json({ user: sanitizeUser(user) });
  });

  // --- Member Profile & 10-Step Onboarding ---
  app.patch('/api/me', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({
      displayName: z.string().min(2).max(60).optional(),
      gender: z.string().min(1).max(30).optional(),
      lookingFor: z.string().min(1).max(40).optional(),
      city: z.string().min(2).max(60).optional(),
      locality: z.string().max(80).optional(),
      bio: z.string().max(600).optional(),
      photoUrl: z.string().max(1_500_000).optional(),
      interests: z.array(z.string().max(40)).max(12).optional(),
      languages: z.array(z.string().max(30)).max(6).optional(),
      intention: z
        .enum(['Long-term Relationship', 'Meaningful Relationship', 'Dating & Friendship', 'Friendship First'])
        .optional(),
      prompts: z
        .array(z.object({ question: z.string().max(140), answer: z.string().max(300) }))
        .max(5)
        .optional(),
      questionnaire: z
        .object({
          communicationStyle: z.enum(['Daily deep talks', 'Balanced check-ins', 'Spontaneous plans']),
          weekendPace: z.enum(['Long drives & cafés', 'Quiet cozy evening', 'Cultural events & music']),
          relationshipPace: z.enum(['Take it slow & steady', 'Natural chemistry', 'Intentional & clear']),
          valuesPriority: z.enum(['Trust & honesty', 'Shared humor & warmth', 'Mutual ambition']),
        })
        .optional(),
      onboardingStep: z.number().int().min(1).max(10).optional(),
      onboardingCompleted: z.boolean().optional(),
      privacySettings: z
        .object({
          showAge: z.boolean(),
          showCityOnly: z.boolean(),
          allowContactShareAfterMatch: z.boolean(),
          discoverable: z.boolean(),
        })
        .optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update' });
      return;
    }
    const d = parsed.data;
    if (d.displayName !== undefined) user.displayName = d.displayName.trim();
    if (d.gender !== undefined) user.gender = d.gender;
    if (d.lookingFor !== undefined) user.lookingFor = d.lookingFor;
    if (d.city !== undefined) user.city = d.city.trim();
    if (d.locality !== undefined) user.locality = d.locality.trim();
    if (d.bio !== undefined) user.bio = d.bio.trim();
    if (d.photoUrl !== undefined) {
      if (d.photoUrl && !d.photoUrl.startsWith('data:image/') && !d.photoUrl.startsWith('/assets/')) {
        res.status(400).json({ error: 'Only uploaded image files are supported for profile photos.' });
        return;
      }
      user.photoUrl = d.photoUrl;
    }
    if (d.interests !== undefined) user.interests = d.interests;
    if (d.languages !== undefined) user.languages = d.languages;
    if (d.intention !== undefined) user.intention = d.intention;
    if (d.prompts !== undefined) user.prompts = d.prompts;
    if (d.questionnaire !== undefined) user.questionnaire = d.questionnaire;
    if (d.onboardingStep !== undefined) user.onboardingStep = d.onboardingStep;
    if (d.onboardingCompleted !== undefined) user.onboardingCompleted = d.onboardingCompleted;
    if (d.privacySettings !== undefined) user.privacySettings = d.privacySettings;

    saveDb();
    res.json({ user: sanitizeUser(user) });
  });

  // --- Verification Requests ---
  app.get('/api/verification/my', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    res.json({
      requests: db.verificationRequests.filter((v) => v.userId === user.id),
    });
  });

  app.post('/api/verification/request', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({
      documentType: z.enum(['Aadhaar (Masked)', 'Passport', 'Driving Licence', 'Selfie Liveness']),
      note: z.string().min(4).max(300),
      selfieSubmitted: z.boolean(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide verification document type and confirmation note.' });
      return;
    }
    const db = getDb();
    const record = {
      id: `ver-${crypto.randomUUID()}`,
      userId: user.id,
      displayName: user.displayName,
      documentType: parsed.data.documentType,
      note: parsed.data.note.trim(),
      selfieSubmitted: parsed.data.selfieSubmitted,
      status: 'PENDING' as const,
      createdAt: new Date().toISOString(),
    };
    db.verificationRequests.unshift(record);
    user.verificationStatus = 'PENDING';
    saveDb();
    res.status(201).json({ request: record, user: sanitizeUser(user) });
  });

  // --- Discovery Actions: Like, Pass, Save, Block ---
  app.get('/api/likes', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const profileMap = new Map(db.profiles.map((p) => [p.id, p]));
    const blockedIds = new Set(db.blocked.filter((b) => b.userId === user.id).map((b) => b.targetProfileId));

    const liked = db.likes
      .filter((l) => l.fromUserId === user.id && !blockedIds.has(l.toProfileId))
      .map((l) => ({ ...l, profile: profileMap.get(l.toProfileId) || null }))
      .filter((l) => l.profile !== null);

    const saved = db.savedProfiles
      .filter((s) => s.userId === user.id && !blockedIds.has(s.profileId))
      .map((s) => ({ ...s, profile: profileMap.get(s.profileId) || null }))
      .filter((s) => s.profile !== null);

    const blocked = db.blocked
      .filter((b) => b.userId === user.id)
      .map((b) => ({ ...b, profile: profileMap.get(b.targetProfileId) || null }));

    res.json({ liked, saved, blocked });
  });

  app.post('/api/discover/like', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({ profileId: z.string().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Profile ID is required.' });
      return;
    }
    const db = getDb();
    const target = db.profiles.find((p) => p.id === parsed.data.profileId && p.status === 'PUBLISHED');
    if (!target) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    if (db.blocked.some((b) => b.userId === user.id && b.targetProfileId === target.id)) {
      res.status(400).json({ error: 'Cannot like a blocked profile.' });
      return;
    }

    const existingLike = db.likes.find(
      (l) => l.fromUserId === user.id && l.toProfileId === target.id
    );
    if (!existingLike) {
      db.likes.unshift({
        id: `like-${crypto.randomUUID()}`,
        fromUserId: user.id,
        toProfileId: target.id,
        createdAt: new Date().toISOString(),
      });
    }

    let match = db.matches.find(
      (m) => m.userId === user.id && m.profileId === target.id && m.status === 'ACTIVE'
    );
    let newlyMatched = false;

    if (!match && target.openToMatch) {
      const compat = computeCompatibility(user.questionnaire, target.questionnaire);
      match = {
        id: `match-${crypto.randomUUID()}`,
        userId: user.id,
        profileId: target.id,
        compatibilityScore: compat.score,
        compatibilityFactors: compat.factors,
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      };
      db.matches.unshift(match);
      newlyMatched = true;
      db.notifications.unshift({
        id: `notif-${crypto.randomUUID()}`,
        userId: user.id,
        title: `Mutual Match with ${target.displayName}`,
        body: `You and ${target.displayName} (${target.locality}) matched. Start a conversation or connect via Telegram/Call.`,
        href: `/chat/${match.id}`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    saveDb();
    res.json({ ok: true, liked: true, newlyMatched, match: match || null });
  });

  app.post('/api/discover/pass', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({ profileId: z.string().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Profile ID is required.' });
      return;
    }
    const db = getDb();
    if (!db.passes.some((p) => p.fromUserId === user.id && p.toProfileId === parsed.data.profileId)) {
      db.passes.push({
        id: `pass-${crypto.randomUUID()}`,
        fromUserId: user.id,
        toProfileId: parsed.data.profileId,
        createdAt: new Date().toISOString(),
      });
    }
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/discover/save', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({ profileId: z.string().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Profile ID is required.' });
      return;
    }
    const db = getDb();
    const idx = db.savedProfiles.findIndex(
      (s) => s.userId === user.id && s.profileId === parsed.data.profileId
    );
    let saved = false;
    if (idx >= 0) {
      db.savedProfiles.splice(idx, 1);
      saved = false;
    } else {
      db.savedProfiles.unshift({
        id: `save-${crypto.randomUUID()}`,
        userId: user.id,
        profileId: parsed.data.profileId,
        createdAt: new Date().toISOString(),
      });
      saved = true;
    }
    saveDb();
    res.json({ ok: true, saved });
  });

  app.post('/api/discover/block', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({
      profileId: z.string().min(1),
      reason: z.string().max(200).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Profile ID is required.' });
      return;
    }
    const db = getDb();
    if (!db.blocked.some((b) => b.userId === user.id && b.targetProfileId === parsed.data.profileId)) {
      db.blocked.push({
        id: `blk-${crypto.randomUUID()}`,
        userId: user.id,
        targetProfileId: parsed.data.profileId,
        reason: parsed.data.reason,
        createdAt: new Date().toISOString(),
      });
    }
    for (const m of db.matches) {
      if (m.userId === user.id && m.profileId === parsed.data.profileId) {
        m.status = 'UNMATCHED';
      }
    }
    saveDb();
    res.json({ ok: true });
  });

  app.delete('/api/discover/block/:profileId', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    db.blocked = db.blocked.filter(
      (b) => !(b.userId === user.id && b.targetProfileId === req.params.profileId)
    );
    saveDb();
    res.json({ ok: true });
  });

  // --- Matches & Mutual-Only Chat ---
  app.get('/api/matches', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const profileMap = new Map(db.profiles.map((p) => [p.id, p]));
    const blockedIds = new Set(db.blocked.filter((b) => b.userId === user.id).map((b) => b.targetProfileId));

    const activeMatches = db.matches
      .filter((m) => m.userId === user.id && m.status === 'ACTIVE' && !blockedIds.has(m.profileId))
      .map((m) => {
        const profile = profileMap.get(m.profileId) || null;
        const thread = db.messages.filter((msg) => msg.matchId === m.id);
        const lastMessage = thread.length > 0 ? thread[thread.length - 1] : null;
        return { ...m, profile, lastMessage, messageCount: thread.length };
      })
      .filter((m) => m.profile !== null);

    res.json({ matches: activeMatches });
  });

  app.post('/api/matches/:matchId/unmatch', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const match = db.matches.find((m) => m.id === req.params.matchId && m.userId === user.id);
    if (!match) {
      res.status(404).json({ error: 'Match not found.' });
      return;
    }
    match.status = 'UNMATCHED';
    saveDb();
    res.json({ ok: true });
  });

  app.get('/api/chats/:matchId', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const match = db.matches.find(
      (m) => m.id === req.params.matchId && m.userId === user.id && m.status === 'ACTIVE'
    );
    if (!match) {
      res.status(403).json({ error: 'Chat access requires an active mutual match.' });
      return;
    }
    const profile = db.profiles.find((p) => p.id === match.profileId);
    if (!profile) {
      res.status(404).json({ error: 'Matched profile not found.' });
      return;
    }
    const messages = db.messages.filter((msg) => msg.matchId === match.id);
    res.json({ match, profile, messages });
  });

  app.post('/api/chats/:matchId/messages', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const match = db.matches.find(
      (m) => m.id === req.params.matchId && m.userId === user.id && m.status === 'ACTIVE'
    );
    if (!match) {
      res.status(403).json({ error: 'Chat access requires an active mutual match.' });
      return;
    }

    const schema = z.object({
      text: z.string().max(1500).default(''),
      replyToMessageId: z.string().optional(),
      attachment: z
        .object({
          name: z.string().max(120),
          mimeType: z.string().max(60),
          size: z.number().int().positive().max(2_000_000),
          dataUrl: z.string().max(2_800_000),
        })
        .optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid message payload.' });
      return;
    }

    const text = parsed.data.text.trim();
    const attachment = parsed.data.attachment;
    if (!text && !attachment) {
      res.status(400).json({ error: 'Message text or attachment is required.' });
      return;
    }
    if (
      attachment &&
      !attachment.mimeType.startsWith('image/') &&
      !attachment.mimeType.startsWith('audio/')
    ) {
      res.status(400).json({ error: 'Only image or voice note audio attachments are allowed.' });
      return;
    }
    if (
      attachment &&
      !attachment.dataUrl.startsWith('data:image/') &&
      !attachment.dataUrl.startsWith('data:audio/')
    ) {
      res.status(400).json({ error: 'Invalid attachment encoding.' });
      return;
    }

    const msg = {
      id: `msg-${crypto.randomUUID()}`,
      matchId: match.id,
      senderId: user.id,
      senderType: 'member' as const,
      text,
      attachment,
      replyToMessageId: parsed.data.replyToMessageId,
      reactions: [],
      readAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    db.messages.push(msg);
    saveDb();
    res.status(201).json({ message: msg });
  });

  app.post('/api/chats/:matchId/messages/:msgId/react', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const match = db.matches.find(
      (m) => m.id === req.params.matchId && m.userId === user.id && m.status === 'ACTIVE'
    );
    if (!match) {
      res.status(403).json({ error: 'Chat access requires an active mutual match.' });
      return;
    }
    const schema = z.object({ emoji: z.string().min(1).max(8) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Emoji required.' });
      return;
    }
    const msg = db.messages.find((m) => m.id === req.params.msgId && m.matchId === match.id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    const idx = msg.reactions.findIndex((r) => r.userId === user.id && r.emoji === parsed.data.emoji);
    if (idx >= 0) {
      msg.reactions.splice(idx, 1);
    } else {
      msg.reactions.push({ userId: user.id, emoji: parsed.data.emoji });
    }
    saveDb();
    res.json({ message: msg });
  });

  // --- Stories (24h expiry) ---
  app.get('/api/stories', (_req, res) => {
    const db = getDb();
    const now = Date.now();
    const active = db.stories.filter((s) => new Date(s.expiresAt).getTime() > now);
    res.json({ stories: active });
  });

  app.post('/api/stories', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({
      caption: z.string().min(2).max(240),
      city: z.string().min(2).max(60).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Story caption is required.' });
      return;
    }
    const now = Date.now();
    const story = {
      id: `story-${crypto.randomUUID()}`,
      profileId: user.id,
      authorName: user.displayName,
      authorPhoto: user.photoUrl || '/assets/profiles/profile_01.jpg',
      caption: parsed.data.caption.trim(),
      city: parsed.data.city?.trim() || user.city,
      mediaUrl: user.photoUrl || '/assets/profiles/profile_01.jpg',
      viewCount: 0,
      reactions: [{ emoji: '❤️', count: 0 }, { emoji: '✨', count: 0 }],
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
    };
    const db = getDb();
    db.stories.unshift(story);
    saveDb();
    res.status(201).json({ story });
  });

  app.post('/api/stories/:id/view', (req, res) => {
    const db = getDb();
    const story = db.stories.find((s) => s.id === req.params.id);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    story.viewCount += 1;
    saveDb();
    res.json({ story });
  });

  app.post('/api/stories/:id/react', (req, res) => {
    const schema = z.object({ emoji: z.string().min(1).max(8) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Emoji required' });
      return;
    }
    const db = getDb();
    const story = db.stories.find((s) => s.id === req.params.id);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    const r = story.reactions.find((item) => item.emoji === parsed.data.emoji);
    if (r) r.count += 1;
    else story.reactions.push({ emoji: parsed.data.emoji, count: 1 });
    saveDb();
    res.json({ story });
  });

  app.delete('/api/stories/:id', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const idx = db.stories.findIndex((s) => s.id === req.params.id && s.profileId === user.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Story not found or not owned by you.' });
      return;
    }
    db.stories.splice(idx, 1);
    saveDb();
    res.json({ ok: true });
  });

  // --- Events ---
  app.get('/api/events', (_req, res) => {
    const db = getDb();
    res.json({ events: db.events });
  });

  app.get('/api/events/:slug', (req, res) => {
    const db = getDb();
    const evt = db.events.find((e) => e.slug === req.params.slug || e.id === req.params.slug);
    if (!evt) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }
    res.json({ event: evt });
  });

  app.post('/api/events/:id/rsvp', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const evt = db.events.find((e) => e.id === req.params.id);
    if (!evt) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    if (evt.status !== 'UPCOMING') {
      res.status(400).json({ error: 'RSVP is closed for this event.' });
      return;
    }
    const idx = evt.rsvpUserIds.indexOf(user.id);
    if (idx >= 0) {
      evt.rsvpUserIds.splice(idx, 1);
      saveDb();
      res.json({ event: evt, rsvped: false });
      return;
    }
    if (evt.rsvpUserIds.length >= evt.capacity) {
      res.status(400).json({ error: 'This event has reached full capacity.' });
      return;
    }
    evt.rsvpUserIds.push(user.id);
    saveDb();
    res.json({ event: evt, rsvped: true });
  });

  app.post('/api/events/:id/checkin', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const evt = db.events.find((e) => e.id === req.params.id);
    if (!evt) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    if (!evt.rsvpUserIds.includes(user.id)) {
      res.status(400).json({ error: 'Please RSVP before checking in.' });
      return;
    }
    if (!evt.checkedInUserIds.includes(user.id)) {
      evt.checkedInUserIds.push(user.id);
    }
    saveDb();
    res.json({ event: evt, checkedIn: true });
  });

  // --- Safety Center, Reports & Date Safety ---
  app.get('/api/reports/my', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    res.json({ reports: db.reports.filter((r) => r.reporterId === user.id) });
  });

  app.post('/api/reports', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({
      targetProfileId: z.string().min(1),
      targetType: z.enum(['profile', 'photo', 'message', 'story']),
      category: z.enum([
        'Spam',
        'Impersonation',
        'Harassment',
        'Commercial Solicitation',
        'Inappropriate Content',
      ]),
      details: z.string().min(5).max(800),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please select a category and describe the concern.' });
      return;
    }
    const db = getDb();
    const now = new Date().toISOString();
    const report = {
      id: `rep-${crypto.randomUUID()}`,
      reporterId: user.id,
      targetProfileId: parsed.data.targetProfileId,
      targetType: parsed.data.targetType,
      category: parsed.data.category,
      details: parsed.data.details.trim(),
      status: 'PENDING' as const,
      createdAt: now,
      updatedAt: now,
    };
    db.reports.unshift(report);
    saveDb();
    res.status(201).json({ report });
  });

  app.post('/api/reports/:id/appeal', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const rep = db.reports.find((r) => r.id === req.params.id && r.reporterId === user.id);
    if (!rep) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    rep.status = 'APPEALED';
    rep.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ report: rep });
  });

  app.get('/api/date-safety', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    res.json({
      plans: db.datePlans.filter((p) => p.userId === user.id),
      contacts: db.trustedContacts.filter((c) => c.userId === user.id),
    });
  });

  app.post('/api/date-safety/contacts', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({
      name: z.string().min(2).max(60),
      relationship: z.string().min(2).max(40),
      phone: z.string().min(8).max(20),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Name, relationship, and phone number are required.' });
      return;
    }
    const db = getDb();
    const contact = {
      id: `tc-${crypto.randomUUID()}`,
      userId: user.id,
      name: parsed.data.name.trim(),
      relationship: parsed.data.relationship.trim(),
      phone: parsed.data.phone.trim(),
      createdAt: new Date().toISOString(),
    };
    db.trustedContacts.unshift(contact);
    saveDb();
    res.status(201).json({ contact });
  });

  app.delete('/api/date-safety/contacts/:id', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    db.trustedContacts = db.trustedContacts.filter(
      (c) => !(c.id === req.params.id && c.userId === user.id)
    );
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/date-safety/plans', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const schema = z.object({
      matchProfileName: z.string().min(2).max(80),
      venue: z.string().min(3).max(160),
      city: z.string().min(2).max(60),
      dateTime: z.string().min(8),
      trustedContactName: z.string().min(2).max(60),
      trustedContactPhone: z.string().min(8).max(20),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'All date safety plan fields are required.' });
      return;
    }
    const db = getDb();
    const plan = {
      id: `dp-${crypto.randomUUID()}`,
      userId: user.id,
      matchProfileName: parsed.data.matchProfileName.trim(),
      venue: parsed.data.venue.trim(),
      city: parsed.data.city.trim(),
      dateTime: parsed.data.dateTime,
      trustedContactName: parsed.data.trustedContactName.trim(),
      trustedContactPhone: parsed.data.trustedContactPhone.trim(),
      shareToken: crypto.randomBytes(12).toString('hex'),
      shareExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      checkedInSafe: false,
      createdAt: new Date().toISOString(),
    };
    db.datePlans.unshift(plan);
    saveDb();
    res.status(201).json({ plan });
  });

  app.post('/api/date-safety/plans/:id/checkin', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const plan = db.datePlans.find((p) => p.id === req.params.id && p.userId === user.id);
    if (!plan) {
      res.status(404).json({ error: 'Date plan not found.' });
      return;
    }
    plan.checkedInSafe = true;
    saveDb();
    res.json({ plan });
  });

  app.get('/api/date-safety/share/:token', (req, res) => {
    const db = getDb();
    const plan = db.datePlans.find((p) => p.shareToken === req.params.token);
    if (!plan || new Date(plan.shareExpiresAt).getTime() < Date.now()) {
      res.status(404).json({ error: 'Date safety share link is invalid or expired.' });
      return;
    }
    res.json({
      plan: {
        matchProfileName: plan.matchProfileName,
        venue: plan.venue,
        city: plan.city,
        dateTime: plan.dateTime,
        checkedInSafe: plan.checkedInSafe,
        shareExpiresAt: plan.shareExpiresAt,
      },
    });
  });

  // --- Notifications, Support, Membership, Privacy ---
  app.get('/api/notifications', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    res.json({ notifications: db.notifications.filter((n) => n.userId === user.id) });
  });

  app.post('/api/notifications/read-all', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    for (const n of db.notifications) {
      if (n.userId === user.id) n.read = true;
    }
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/support/tickets', rateLimit(15, 60_000), (req, res) => {
    const user = getAuthenticatedUser(req);
    const schema = z.object({
      name: z.string().min(2).max(80),
      email: z.string().email(),
      subject: z.string().min(3).max(120),
      message: z.string().min(10).max(1500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all contact fields accurately.' });
      return;
    }
    const db = getDb();
    const ticket = {
      id: `tkt-${crypto.randomUUID()}`,
      userId: user?.id || null,
      name: parsed.data.name.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
      status: 'OPEN' as const,
      createdAt: new Date().toISOString(),
    };
    db.supportTickets.unshift(ticket);
    saveDb();
    res.status(201).json({ ticket });
  });

  app.get('/api/membership/status', (_req, res) => {
    const configured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
    res.json({
      paymentGatewayConfigured: configured,
      provider: configured ? 'Razorpay' : null,
    });
  });

  app.post('/api/membership/checkout', requireMemberAuth, (req, res) => {
    const configured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
    if (!configured) {
      res.status(503).json({
        status: 'configuration_required',
        error:
          'Payment checkout is disabled because RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are not configured on the server. Essential safety and Telegram/Calling features remain free.',
      });
      return;
    }
    res.status(501).json({
      status: 'configuration_required',
      error: 'Webhook endpoint verification must be completed with your live gateway key.',
    });
  });

  app.get('/api/privacy/export', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    db.privacyRequests.unshift({
      id: `prv-${crypto.randomUUID()}`,
      userId: user.id,
      type: 'EXPORT',
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });
    saveDb();

    const exportBundle = {
      exportedAt: new Date().toISOString(),
      account: sanitizeUser(user),
      likes: db.likes.filter((l) => l.fromUserId === user.id),
      savedProfiles: db.savedProfiles.filter((s) => s.userId === user.id),
      matches: db.matches.filter((m) => m.userId === user.id),
      messages: db.messages.filter((m) => m.senderId === user.id),
      datePlans: db.datePlans.filter((d) => d.userId === user.id),
      trustedContacts: db.trustedContacts.filter((t) => t.userId === user.id),
      reports: db.reports.filter((r) => r.reporterId === user.id),
    };
    res.json(exportBundle);
  });

  app.delete('/api/privacy/account', requireMemberAuth, (req, res) => {
    const user = (req as Request & { memberUser: StoredUser }).memberUser;
    const db = getDb();
    const userMatchIds = new Set(db.matches.filter((m) => m.userId === user.id).map((m) => m.id));
    db.users = db.users.filter((u) => u.id !== user.id);
    db.likes = db.likes.filter((l) => l.fromUserId !== user.id);
    db.passes = db.passes.filter((p) => p.fromUserId !== user.id);
    db.savedProfiles = db.savedProfiles.filter((s) => s.userId !== user.id);
    db.blocked = db.blocked.filter((b) => b.userId !== user.id);
    db.matches = db.matches.filter((m) => m.userId !== user.id);
    db.messages = db.messages.filter((m) => !userMatchIds.has(m.matchId) && m.senderId !== user.id);
    db.datePlans = db.datePlans.filter((d) => d.userId !== user.id);
    db.trustedContacts = db.trustedContacts.filter((t) => t.userId !== user.id);
    db.notifications = db.notifications.filter((n) => n.userId !== user.id);
    db.privacyRequests.unshift({
      id: `prv-${crypto.randomUUID()}`,
      userId: user.id,
      type: 'DELETE',
      status: 'COMPLETED',
      createdAt: new Date().toISOString(),
    });
    saveDb();
    clearAuthCookie(res, req, SESSION_COOKIE_NAME);
    res.json({ ok: true });
  });

  // --- Admin Auth & Management ---
  app.get('/api/admin/status', (req, res) => {
    const db = getDb();
    const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const isClaimed = Boolean(db.adminCredential);
    const check = isAdminRequest(req);
    res.json({
      hasEnvPasscode,
      isClaimed,
      setupRequired: !hasEnvPasscode && !isClaimed,
      authenticated: check.ok,
    });
  });

  app.post('/api/admin/claim', rateLimit(10, 60_000), (req, res) => {
    const db = getDb();
    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(409).json({ error: 'Admin passcode is already managed via environment secret.' });
      return;
    }
    if (db.adminCredential) {
      res.status(409).json({ error: 'Admin access has already been claimed. Please sign in.' });
      return;
    }
    const schema = z.object({ passcode: z.string().min(8, 'Admin passcode must be at least 8 characters') });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid passcode.' });
      return;
    }
    const { hash, salt } = hashPassword(parsed.data.passcode);
    db.adminCredential = {
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    addAuditLog('Initial Admin Setup', 'CLAIM_ADMIN', 'system', 'First-run admin passcode claimed.');
    saveDb();

    const token = signSessionToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    setAuthCookie(res, req, ADMIN_COOKIE_NAME, token);
    res.json({ ok: true, adminToken: token });
  });

  app.post('/api/admin/login', rateLimit(15, 60_000), (req, res) => {
    const db = getDb();
    const schema = z.object({ passcode: z.string().min(1) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;
    if (envPass) {
      const a = Buffer.from(parsed.data.passcode);
      const b = Buffer.from(envPass);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (db.adminCredential) {
      valid = verifyPassword(
        parsed.data.passcode,
        db.adminCredential.passwordHash,
        db.adminCredential.passwordSalt
      );
    } else {
      res.status(400).json({ error: 'Admin passcode not set up yet. Complete first-run setup.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    const token = signSessionToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    setAuthCookie(res, req, ADMIN_COOKIE_NAME, token);
    addAuditLog('admin', 'ADMIN_LOGIN', 'session', 'Admin signed in');
    saveDb();
    res.json({ ok: true, adminToken: token });
  });

  app.post('/api/admin/logout', (req, res) => {
    clearAuthCookie(res, req, ADMIN_COOKIE_NAME);
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdminAuth, (_req, res) => {
    const db = getDb();
    const telegramClicks = db.contactClicks.filter((c) => c.channel === 'telegram').length;
    const callClicks = db.contactClicks.filter((c) => c.channel === 'call').length;
    res.json({
      metrics: {
        totalProfiles: db.profiles.length,
        publishedProfiles: db.profiles.filter((p) => p.status === 'PUBLISHED').length,
        registeredMembers: db.users.length,
        activeMatches: db.matches.filter((m) => m.status === 'ACTIVE').length,
        totalMessages: db.messages.length,
        pendingVerifications: db.verificationRequests.filter((v) => v.status === 'PENDING').length,
        openReports: db.reports.filter((r) => r.status === 'PENDING' || r.status === 'UNDER_REVIEW' || r.status === 'APPEALED').length,
        telegramClicks,
        callClicks,
      },
      profiles: db.profiles,
      users: db.users.map(sanitizeUser),
      verificationRequests: db.verificationRequests,
      reports: db.reports,
      events: db.events,
      supportTickets: db.supportTickets,
      auditLogs: db.auditLogs,
      settings: db.settings,
      integrations: {
        paymentsConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
        turnConfigured: Boolean(process.env.TURN_SERVER_URL),
        emailOtpConfigured: Boolean(process.env.SMTP_HOST || process.env.RESEND_API_KEY),
      },
    });
  });

  app.patch('/api/admin/profiles/:id', requireAdminAuth, (req, res) => {
    const db = getDb();
    const profile = db.profiles.find((p) => p.id === req.params.id);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    const schema = z.object({
      status: z.enum(['PUBLISHED', 'DRAFT', 'UNDER_REVIEW', 'HIDDEN']).optional(),
      verificationStatus: z.enum(['UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED']).optional(),
      isFeatured: z.boolean().optional(),
      openToMatch: z.boolean().optional(),
      bio: z.string().min(5).max(600).optional(),
      locality: z.string().min(2).max(120).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update.' });
      return;
    }
    Object.assign(profile, parsed.data, { updatedAt: new Date().toISOString() });
    // Enforce fixed contact handles per spec
    profile.telegramHandle = PLATFORM_CONTACT.telegramHandle;
    profile.telegramUrl = PLATFORM_CONTACT.telegramUrl;
    profile.phoneNumber = PLATFORM_CONTACT.phoneNumber;
    profile.telUrl = PLATFORM_CONTACT.telUrl;

    addAuditLog(
      (req as Request & { adminActor: string }).adminActor,
      'UPDATE_PROFILE',
      profile.displayName,
      JSON.stringify(parsed.data)
    );
    saveDb();
    res.json({ profile });
  });

  app.post('/api/admin/verifications/:id', requireAdminAuth, (req, res) => {
    const db = getDb();
    const vr = db.verificationRequests.find((v) => v.id === req.params.id);
    if (!vr) {
      res.status(404).json({ error: 'Verification request not found.' });
      return;
    }
    const schema = z.object({ status: z.enum(['APPROVED', 'REJECTED']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid decision.' });
      return;
    }
    vr.status = parsed.data.status;
    vr.reviewedBy = (req as Request & { adminActor: string }).adminActor;
    vr.reviewedAt = new Date().toISOString();
    const user = db.users.find((u) => u.id === vr.userId);
    if (user) {
      user.verificationStatus = parsed.data.status === 'APPROVED' ? 'VERIFIED' : 'REJECTED';
      db.notifications.unshift({
        id: `notif-${crypto.randomUUID()}`,
        userId: user.id,
        title: `Verification ${parsed.data.status === 'APPROVED' ? 'Approved' : 'Update'}`,
        body:
          parsed.data.status === 'APPROVED'
            ? 'Your 18+ identity & photo verification has been approved.'
            : 'Your verification submission could not be approved. Please resubmit clearly.',
        href: '/verification',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
    addAuditLog(vr.reviewedBy, 'REVIEW_VERIFICATION', vr.displayName, parsed.data.status);
    saveDb();
    res.json({ request: vr });
  });

  app.patch('/api/admin/reports/:id', requireAdminAuth, (req, res) => {
    const db = getDb();
    const rep = db.reports.find((r) => r.id === req.params.id);
    if (!rep) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    const schema = z.object({
      status: z.enum(['PENDING', 'UNDER_REVIEW', 'ACTION_TAKEN', 'REJECTED', 'APPEALED', 'CLOSED']),
      resolutionNote: z.string().max(400).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid report update.' });
      return;
    }
    rep.status = parsed.data.status;
    if (parsed.data.resolutionNote !== undefined) rep.resolutionNote = parsed.data.resolutionNote.trim();
    rep.updatedAt = new Date().toISOString();

    addAuditLog(
      (req as Request & { adminActor: string }).adminActor,
      'UPDATE_REPORT',
      rep.id,
      `Status -> ${rep.status}`
    );
    saveDb();
    res.json({ report: rep });
  });

  app.post('/api/admin/events', requireAdminAuth, (req, res) => {
    const schema = z.object({
      title: z.string().min(4).max(120),
      city: z.string().min(2).max(60),
      venue: z.string().min(4).max(160),
      dateTime: z.string().min(8),
      description: z.string().min(10).max(500),
      capacity: z.number().int().min(4).max(500),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event data.' });
      return;
    }
    const db = getDb();
    const slug = `${parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}-${crypto.randomBytes(2).toString('hex')}`;
    const event = {
      id: `evt-${crypto.randomUUID()}`,
      slug,
      title: parsed.data.title.trim(),
      city: parsed.data.city.trim(),
      venue: parsed.data.venue.trim(),
      dateTime: parsed.data.dateTime,
      description: parsed.data.description.trim(),
      capacity: parsed.data.capacity,
      rsvpUserIds: [],
      checkedInUserIds: [],
      createdBy: 'Admin',
      status: 'UPCOMING' as const,
      createdAt: new Date().toISOString(),
    };
    db.events.unshift(event);
    addAuditLog(
      (req as Request & { adminActor: string }).adminActor,
      'CREATE_EVENT',
      event.title,
      `${event.city} · cap ${event.capacity}`
    );
    saveDb();
    res.status(201).json({ event });
  });

  app.patch('/api/admin/users/:id/suspend', requireAdminAuth, (req, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    user.suspended = !user.suspended;
    addAuditLog(
      (req as Request & { adminActor: string }).adminActor,
      user.suspended ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
      user.email,
      `suspended=${user.suspended}`
    );
    saveDb();
    res.json({ user: sanitizeUser(user) });
  });

  app.patch('/api/admin/settings', requireAdminAuth, (req, res) => {
    const db = getDb();
    const schema = z.object({
      maintenanceMode: z.boolean().optional(),
      requireModerationBeforePublish: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings.' });
      return;
    }
    Object.assign(db.settings, parsed.data);
    addAuditLog(
      (req as Request & { adminActor: string }).adminActor,
      'UPDATE_SETTINGS',
      'platform',
      JSON.stringify(parsed.data)
    );
    saveDb();
    res.json({ settings: db.settings });
  });

  // --- Mount Vite or Static Production Build ---
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR);
  if (isProd) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cashoopay-Service server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Cashoopay-Service server:', err);
  process.exit(1);
});
