import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Phone, ShieldCheck } from 'lucide-react';
import { TelegramIcon } from '../components/TelegramIcon.tsx';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch, setAdminToken } from '../lib/api.ts';
import { BLOG_POSTS, CITIES_DATA, FAQ_ITEMS } from '../shared/content.ts';
import { PLATFORM_CONTACT } from '../shared/pdfProfiles.ts';
import type {
  AdminAuditLog,
  EventRecord,
  ProfileRecord,
  ReportRecord,
  SupportTicketRecord,
  UserAccount,
  VerificationRequestRecord,
} from '../shared/types.ts';

export function PublicInfoPage({
  page,
}: {
  page:
    | 'about'
    | 'how-it-works'
    | 'safety'
    | 'community-guidelines'
    | 'privacy'
    | 'terms'
    | 'cookies'
    | 'contact'
    | 'help'
    | 'faq'
    | 'blog'
    | 'cities';
}) {
  const { slug } = useParams<{ slug?: string }>();
  const { toast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/api/support/tickets', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      toast('Support & grievance ticket logged.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to send message', 'error');
    }
  }

  if (page === 'blog') {
    const post = slug ? BLOG_POSTS.find((p) => p.slug === slug) : null;
    if (post) {
      return (
        <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <Link to="/blog" className="text-xs font-medium text-[#B22234] hover:underline">
            ← Back to Journal
          </Link>
          <p className="text-xs text-[#6B625E]">{post.category} · {post.publishedAt} · {post.readTime}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">{post.title}</h1>
          <div className="space-y-4 text-base leading-relaxed text-[#242424] dark:text-[#F5EFEA]">
            {post.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </article>
      );
    }
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display text-3xl font-semibold">Relationship & Safety Journal</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.map((p) => (
            <Link
              key={p.slug}
              to={`/blog/${p.slug}`}
              className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
            >
              <p className="text-xs text-[#6B625E]">{p.category} · {p.readTime}</p>
              <h2 className="mt-2 font-display text-xl font-semibold">{p.title}</h2>
              <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">{p.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'cities') {
    const city = slug ? CITIES_DATA.find((c) => c.slug === slug) : null;
    if (city) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <Link to="/cities" className="text-xs font-medium text-[#B22234] hover:underline">
            ← All Communities
          </Link>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">{city.name}</h1>
          <p className="text-sm text-[#6B625E]">{city.state}</p>
          <p className="text-base leading-relaxed">{city.description}</p>
          <ul className="space-y-2 text-sm">
            {city.highlights.map((h) => (
              <li key={h}>· {h}</li>
            ))}
          </ul>
          <Link to="/discover" className="inline-block px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
            Browse Verified Profiles
          </Link>
        </div>
      );
    }
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display text-3xl font-semibold">Tricity & Punjab Communities</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CITIES_DATA.map((c) => (
            <Link
              key={c.slug}
              to={`/cities/${c.slug}`}
              className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
            >
              <p className="text-xs text-[#6B625E]">{c.state}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">{c.name}</h2>
              <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">{c.description}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'faq') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display text-3xl font-semibold">Frequently Asked Questions</h1>
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
              <h2 className="font-display text-lg font-semibold">{item.q}</h2>
              <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (page === 'contact' || page === 'help') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <h1 className="font-display text-3xl font-semibold">Contact, Help & Grievance Channel</h1>
          <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Reach us directly via Telegram or phone, or log a tracked support/grievance ticket below.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={PLATFORM_CONTACT.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0088CC] text-white"
            >
              <TelegramIcon className="w-4 h-4" />
              <span>Telegram Channel</span>
            </a>
            <a
              href={PLATFORM_CONTACT.telUrl}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#B22234] text-white tabular-nums"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{PLATFORM_CONTACT.phoneNumber}</span>
            </a>
          </div>
        </div>

        <form
          onSubmit={submitTicket}
          className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-4"
        >
          <h2 className="font-display text-xl font-semibold">Submit Support or Grievance Ticket</h2>
          {submitted && (
            <p className="p-3 text-xs rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
              Your ticket has been recorded and forwarded to the moderation & grievance queue.
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          />
          <textarea
            required
            minLength={10}
            rows={4}
            placeholder="Describe your request or grievance..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          />
          <button type="submit" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
            Submit Ticket
          </button>
        </form>
      </div>
    );
  }

  const DOC_MAP: Record<string, { title: string; paragraphs: string[] }> = {
    about: {
      title: 'About Cashoopay-Service',
      paragraphs: [
        'Cashoopay-Service is an 18+ relationship, friendship, and genuine dating platform designed for India in English, Hindi, and Punjabi.',
        'We bring together curated, verified member profiles with transparent compatibility matching, mutual-interest chat, and instant Telegram (@cashoopay) and phone calling (+919728199145) connections.',
      ],
    },
    'how-it-works': {
      title: 'How Cashoopay-Service Works',
      paragraphs: [
        '1. Create an 18+ verified account with your date of birth, relationship intention, and compatibility preferences.',
        '2. Browse verified profiles in Discover filtered by locality, age range, languages, and intentions.',
        '3. Connect immediately via Telegram or Phone Call, or send a Like to unlock mutual-match private messaging.',
        '4. Plan safe public meetings using the free Date Safety Planner and trusted contact check-ins.',
      ],
    },
    safety: {
      title: 'Safety Standards & Trust',
      paragraphs: [
        'Safety tools on Cashoopay-Service are always free. Every member can block profiles, submit detailed reports, appeal moderation decisions, and create expiring Date Safety check-in links.',
        'Underage registration is rejected automatically on the server. Harassment, impersonation, and commercial solicitation violate community policy and are subject to moderation review.',
      ],
    },
    'community-guidelines': {
      title: 'Community Guidelines',
      paragraphs: [
        'Treat every member with respect and honesty. Only upload photographs you own and keep personal interactions consensual.',
        'Spam, impersonation, abusive language, harassment, and non-consensual sharing of private personal records are prohibited.',
      ],
    },
    privacy: {
      title: 'Privacy Policy (DPDP Aligned)',
      paragraphs: [
        'Cashoopay-Service collects only the details required to verify 18+ eligibility, compute compatibility preferences, and provide member discovery and messaging.',
        'Your email address, full date of birth, password hash, and private safety plans are never exposed publicly. You can export all account data or permanently delete your account at any time in Privacy Settings.',
      ],
    },
    terms: {
      title: 'Terms of Service',
      paragraphs: [
        'By creating an account or accessing Cashoopay-Service, you confirm that you are at least 18 years of age and legally permitted to use adult relationship platforms in India.',
        'Members are responsible for the accuracy of their profile details and respectful conduct during both online messaging and in-person meetings.',
      ],
    },
    cookies: {
      title: 'Cookie & Session Notice',
      paragraphs: [
        'Cashoopay-Service uses strictly necessary HttpOnly session cookies for authenticated member and moderation sessions.',
        'We do not cache private chats or sensitive account data in offline service-worker storage.',
      ],
    },
  };

  const doc = DOC_MAP[page] || DOC_MAP.about;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold">{doc.title}</h1>
      <div className="space-y-4 text-base leading-relaxed text-[#242424] dark:text-[#F5EFEA]">
        {doc.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}

interface AdminOverviewData {
  metrics: {
    totalProfiles: number;
    publishedProfiles: number;
    registeredMembers: number;
    activeMatches: number;
    totalMessages: number;
    pendingVerifications: number;
    openReports: number;
    telegramClicks: number;
    callClicks: number;
  };
  profiles: ProfileRecord[];
  users: UserAccount[];
  verificationRequests: VerificationRequestRecord[];
  reports: ReportRecord[];
  events: EventRecord[];
  supportTickets: SupportTicketRecord[];
  auditLogs: AdminAuditLog[];
  settings: {
    siteName: string;
    maintenanceMode: boolean;
    requireModerationBeforePublish: boolean;
  };
  integrations: {
    paymentsConfigured: boolean;
    turnConfigured: boolean;
    emailOtpConfigured: boolean;
  };
}

export function AdminDashboardPage() {
  const { toast } = useApp();
  const [status, setStatus] = useState<{
    setupRequired: boolean;
    authenticated: boolean;
  } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'profiles' | 'moderation' | 'events' | 'users' | 'audit'>('profiles');

  const [evtTitle, setEvtTitle] = useState('');
  const [evtCity, setEvtCity] = useState('Zirakpur');
  const [evtVenue, setEvtVenue] = useState('');
  const [evtDate, setEvtDate] = useState('');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtCap, setEvtCap] = useState(30);

  async function checkStatus() {
    const res = await apiFetch<{ setupRequired: boolean; authenticated: boolean }>('/api/admin/status');
    setStatus(res);
    if (res.authenticated) {
      loadOverview();
    }
  }

  async function loadOverview() {
    try {
      const res = await apiFetch<AdminOverviewData>('/api/admin/overview', { isAdmin: true });
      setData(res);
    } catch {
      setData(null);
    }
  }

  useEffect(() => {
    checkStatus().catch(() => undefined);
  }, []);

  async function handleClaimOrLogin(e: React.FormEvent) {
    e.preventDefault();
    try {
      const endpoint = status?.setupRequired ? '/api/admin/claim' : '/api/admin/login';
      const res = await apiFetch<{ adminToken: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      setAdminToken(res.adminToken);
      setPasscode('');
      toast(status?.setupRequired ? 'Admin passcode set up and unlocked.' : 'Admin signed in.', 'success');
      await checkStatus();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Admin authentication failed', 'error');
    }
  }

  async function updateProfileStatus(profileId: string, nextStatus: ProfileRecord['status']) {
    await apiFetch(`/api/admin/profiles/${profileId}`, {
      method: 'PATCH',
      isAdmin: true,
      body: JSON.stringify({ status: nextStatus }),
    });
    toast(`Profile updated to ${nextStatus}.`, 'success');
    loadOverview();
  }

  async function toggleFeatured(profile: ProfileRecord) {
    await apiFetch(`/api/admin/profiles/${profile.id}`, {
      method: 'PATCH',
      isAdmin: true,
      body: JSON.stringify({ isFeatured: !profile.isFeatured }),
    });
    loadOverview();
  }

  async function reviewVerification(id: string, decision: 'APPROVED' | 'REJECTED') {
    await apiFetch(`/api/admin/verifications/${id}`, {
      method: 'POST',
      isAdmin: true,
      body: JSON.stringify({ status: decision }),
    });
    toast(`Verification ${decision.toLowerCase()}.`, 'success');
    loadOverview();
  }

  async function updateReport(id: string, nextStatus: ReportRecord['status']) {
    await apiFetch(`/api/admin/reports/${id}`, {
      method: 'PATCH',
      isAdmin: true,
      body: JSON.stringify({ status: nextStatus }),
    });
    toast(`Report marked ${nextStatus}.`, 'info');
    loadOverview();
  }

  async function toggleSuspend(userId: string) {
    await apiFetch(`/api/admin/users/${userId}/suspend`, {
      method: 'PATCH',
      isAdmin: true,
    });
    loadOverview();
  }

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/events', {
        method: 'POST',
        isAdmin: true,
        body: JSON.stringify({
          title: evtTitle,
          city: evtCity,
          venue: evtVenue,
          dateTime: evtDate,
          description: evtDesc,
          capacity: Number(evtCap),
        }),
      });
      setEvtTitle('');
      setEvtVenue('');
      setEvtDesc('');
      toast('Event created and published.', 'success');
      loadOverview();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to create event', 'error');
    }
  }

  if (!status) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center text-sm text-[#6B625E]">
        Checking admin status...
      </div>
    );
  }

  if (!status.authenticated || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#B22234] mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Server-Verified Admin Access</span>
          </div>
          <h1 className="font-display text-2xl font-semibold">
            {status.setupRequired ? 'First-Run Admin Setup' : 'Admin & Moderation Sign In'}
          </h1>
          <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            {status.setupRequired
              ? 'No ADMIN_PASSCODE environment secret is set yet. Choose an admin passcode (min 8 characters) to lock and claim the moderation console.'
              : 'Enter the server admin passcode to access moderation, profile publishing, and audit logs.'}
          </p>
          <form onSubmit={handleClaimOrLogin} className="mt-5 space-y-4">
            <input
              type="password"
              required
              minLength={status.setupRequired ? 8 : 1}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={status.setupRequired ? 'Create admin passcode (8+ chars)' : 'Enter admin passcode'}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
            >
              {status.setupRequired ? 'Set Passcode & Open Console' : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">Moderation & Admin Console</h1>
          <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Manage the 14 PDF profiles, member verifications, safety reports, community events, and audit logs.
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await apiFetch('/api/admin/logout', { method: 'POST' });
            setAdminToken(null);
            checkStatus();
          }}
          className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
        >
          Lock Console
        </button>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Published Profiles', val: `${data.metrics.publishedProfiles} / ${data.metrics.totalProfiles}` },
          { label: 'Registered Members', val: String(data.metrics.registeredMembers) },
          { label: 'Active Matches', val: String(data.metrics.activeMatches) },
          { label: 'Telegram Clicks', val: String(data.metrics.telegramClicks) },
          { label: 'Call Clicks', val: String(data.metrics.callClicks) },
        ].map((m) => (
          <div
            key={m.label}
            className="p-4 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl"
          >
            <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">{m.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{m.val}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-[#F7F1E8] dark:bg-[#26211E] rounded-lg w-fit">
        {(
          [
            { key: 'profiles', label: `PDF Profiles (${data.profiles.length})` },
            {
              key: 'moderation',
              label: `Verifications & Reports (${data.metrics.pendingVerifications + data.metrics.openReports})`,
            },
            { key: 'events', label: `Events (${data.events.length})` },
            { key: 'users', label: `Members (${data.users.length})` },
            { key: 'audit', label: `Audit Logs (${data.auditLogs.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md tabular-nums ${
              tab === item.key
                ? 'bg-white dark:bg-[#1D1917] text-[#242424] dark:text-white shadow-sm'
                : 'text-[#6B625E]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'profiles' && (
        <div className="bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EAE0D5] dark:border-[#322B27] text-xs text-[#6B625E]">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">Locality</th>
                <th className="px-4 py-3">Telegram / Call</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE0D5] dark:divide-[#322B27]">
              {data.profiles.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 tabular-nums">{p.serial}</td>
                  <td className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-2.5">
                      <img src={p.photoUrl} alt={p.displayName} className="w-8 h-10 rounded object-cover" />
                      <span>{p.displayName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{p.ageLabel}</td>
                  <td className="px-4 py-3 text-xs">{p.locality}</td>
                  <td className="px-4 py-3 text-xs tabular-nums">
                    {p.telegramHandle} · {p.phoneNumber}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{p.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <select
                        value={p.status}
                        onChange={(e) =>
                          updateProfileStatus(p.id, e.target.value as ProfileRecord['status'])
                        }
                        className="px-2 py-1 text-xs rounded border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
                      >
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="DRAFT">DRAFT</option>
                        <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                        <option value="HIDDEN">HIDDEN</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleFeatured(p)}
                        className="px-2 py-1 text-xs rounded border border-[#EAE0D5] dark:border-[#322B27]"
                      >
                        {p.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-3">
            <h2 className="font-display text-xl font-semibold">18+ Verification Queue</h2>
            {data.verificationRequests.length === 0 ? (
              <p className="text-sm text-[#6B625E]">No pending verification requests.</p>
            ) : (
              data.verificationRequests.map((v) => (
                <div key={v.id} className="p-3 rounded-lg bg-[#FEFAF5] dark:bg-[#141110] flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-semibold">{v.displayName} · {v.documentType}</p>
                    <p className="text-xs text-[#6B625E]">{v.note} · Status: {v.status}</p>
                  </div>
                  {v.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => reviewVerification(v.id, 'APPROVED')}
                        className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-700 text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => reviewVerification(v.id, 'REJECTED')}
                        className="px-2.5 py-1 text-xs font-semibold rounded bg-[#B22234] text-white"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-3">
            <h2 className="font-display text-xl font-semibold">Safety Reports & Support Tickets</h2>
            {data.reports.length === 0 && data.supportTickets.length === 0 ? (
              <p className="text-sm text-[#6B625E]">No safety reports or support tickets yet.</p>
            ) : (
              <>
                {data.reports.map((r) => (
                  <div key={r.id} className="p-3 rounded-lg bg-[#FEFAF5] dark:bg-[#141110] space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{r.category} ({r.targetProfileId})</span>
                      <select
                        value={r.status}
                        onChange={(e) => updateReport(r.id, e.target.value as ReportRecord['status'])}
                        className="px-2 py-1 text-xs rounded border border-[#EAE0D5] dark:border-[#322B27]"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                        <option value="ACTION_TAKEN">ACTION_TAKEN</option>
                        <option value="REJECTED">REJECTED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </div>
                    <p className="text-xs text-[#6B625E]">{r.details}</p>
                  </div>
                ))}
                {data.supportTickets.map((t) => (
                  <div key={t.id} className="p-3 rounded-lg bg-[#FEFAF5] dark:bg-[#141110] text-sm">
                    <p className="font-semibold">Ticket: {t.subject}</p>
                    <p className="text-xs text-[#6B625E]">{t.name} ({t.email}) — {t.message}</p>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={createEvent}
            className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-3"
          >
            <h2 className="font-display text-xl font-semibold">Create Community Event</h2>
            <input
              type="text"
              required
              placeholder="Event Title"
              value={evtTitle}
              onChange={(e) => setEvtTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="City"
                value={evtCity}
                onChange={(e) => setEvtCity(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
              <input
                type="number"
                min={4}
                max={500}
                value={evtCap}
                onChange={(e) => setEvtCap(Number(e.target.value))}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Public Venue"
              value={evtVenue}
              onChange={(e) => setEvtVenue(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <input
              type="datetime-local"
              required
              value={evtDate}
              onChange={(e) => setEvtDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <textarea
              required
              minLength={10}
              rows={3}
              placeholder="Event details..."
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <button type="submit" className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
              Publish Event
            </button>
          </form>

          <div className="space-y-3">
            {data.events.map((ev) => (
              <div key={ev.id} className="p-4 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
                <p className="font-semibold">{ev.title}</p>
                <p className="text-xs text-[#6B625E] mt-1 tabular-nums">
                  {ev.city} · {ev.venue} · {ev.rsvpUserIds.length}/{ev.capacity} RSVPs
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EAE0D5] dark:border-[#322B27] text-xs text-[#6B625E]">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE0D5] dark:divide-[#322B27]">
              {data.users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-[#6B625E]">
                    No registered member accounts yet.
                  </td>
                </tr>
              ) : (
                data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium">{u.displayName}</td>
                    <td className="px-4 py-3 text-xs">{u.email}</td>
                    <td className="px-4 py-3 tabular-nums">{u.age}</td>
                    <td className="px-4 py-3 text-xs">{u.city}</td>
                    <td className="px-4 py-3 text-xs">{u.verificationStatus}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSuspend(u.id)}
                        className="px-2.5 py-1 text-xs rounded border border-[#EAE0D5] dark:border-[#322B27]"
                      >
                        {u.suspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-2 text-xs">
          {data.auditLogs.length === 0 ? (
            <p className="text-[#6B625E]">No audit logs recorded yet.</p>
          ) : (
            data.auditLogs.map((log) => (
              <div key={log.id} className="py-2 border-b border-[#EAE0D5] dark:border-[#322B27] flex flex-wrap justify-between gap-2">
                <span>
                  <strong>{log.action}</strong> on <em>{log.target}</em> — {log.details}
                </span>
                <span className="text-[#6B625E] tabular-nums">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
