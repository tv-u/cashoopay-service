import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getDb, type StoredUser } from './store.ts';
import type { UserAccount } from '../shared/types.ts';

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const candidate = crypto.scryptSync(password, storedSalt, 64);
  const target = Buffer.from(storedHash, 'hex');
  if (candidate.length !== target.length) return false;
  return crypto.timingSafeEqual(candidate, target);
}

export interface SessionPayload {
  sub: string;
  role: 'member' | 'admin';
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.sub || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export const SESSION_COOKIE_NAME = 'Cashoopay-Service_session';
export const ADMIN_COOKIE_NAME = 'Cashoopay-Service_admin';

export function setAuthCookie(res: Response, req: Request, name: string, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie(name, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response, req: Request, name: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie(name, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    path: '/',
  });
}

export function sanitizeUser(u: StoredUser): UserAccount {
  const { passwordHash: _ph, passwordSalt: _ps, ...rest } = u;
  return rest;
}

export function extractBearerOrCookie(req: Request, cookieName: string): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[cookieName] || null;
}

export function getAuthenticatedUser(req: Request): StoredUser | null {
  const token = extractBearerOrCookie(req, SESSION_COOKIE_NAME);
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload || payload.role !== 'member') return null;
  const db = getDb();
  const user = db.users.find((u) => u.id === payload.sub && !u.suspended);
  return user || null;
}

export function requireMemberAuth(req: Request, res: Response, next: NextFunction): void {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  (req as Request & { memberUser: StoredUser }).memberUser = user;
  next();
}

export function isAdminRequest(req: Request): { ok: boolean; actor: string } {
  const headerToken = req.headers['x-admin-token'];
  const adminToken =
    typeof headerToken === 'string' && headerToken.trim()
      ? headerToken.trim()
      : extractBearerOrCookie(req, ADMIN_COOKIE_NAME);
  if (adminToken) {
    const payload = verifySessionToken(adminToken);
    if (payload && payload.role === 'admin') {
      return { ok: true, actor: payload.sub };
    }
  }
  return { ok: false, actor: '' };
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const check = isAdminRequest(req);
  if (!check.ok) {
    res.status(403).json({ error: 'Admin authorization required' });
    return;
  }
  (req as Request & { adminActor: string }).adminActor = check.actor;
  next();
}

export function calculateAgeFromDob(dobStr: string): number | null {
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - dob.getUTCFullYear();
  const m = now.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) {
    age--;
  }
  return age;
}
