import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Copy, MapPin, Shield, Trash2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { MEMBERSHIP_TIERS } from '../shared/content.ts';
import type {
  DatePlanRecord,
  EventRecord,
  ReportRecord,
  StoryRecord,
  TrustedContactRecord,
} from '../shared/types.ts';

export function StoriesPage() {
  const { user, toast } = useApp();
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [caption, setCaption] = useState('');
  const [posting, setPosting] = useState(false);

  async function load() {
    const res = await apiFetch<{ stories: StoryRecord[] }>('/api/stories');
    setStories(res.stories);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function publishStory(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setPosting(true);
    try {
      await apiFetch('/api/stories', {
        method: 'POST',
        body: JSON.stringify({ caption }),
      });
      setCaption('');
      toast('24-hour story published.', 'success');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to post story', 'error');
    } finally {
      setPosting(false);
    }
  }

  async function reactStory(id: string, emoji: string) {
    await apiFetch(`/api/stories/${id}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
    load();
  }

  async function deleteStory(id: string) {
    await apiFetch(`/api/stories/${id}`, { method: 'DELETE' });
    toast('Story deleted.', 'info');
    load();
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold">24-Hour Stories</h1>
          <p className="mt-1 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Short updates from Zirakpur members that expire automatically after 24 hours.
          </p>
        </div>
      </div>

      {user && (
        <form
          onSubmit={publishStory}
          className="p-4 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            required
            minLength={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Share a brief update (expires in 24h)..."
            className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          />
          <button
            type="submit"
            disabled={posting}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white whitespace-nowrap"
          >
            {posting ? 'Posting...' : 'Post Story'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stories.map((s) => (
          <article
            key={s.id}
            onMouseEnter={() => apiFetch(`/api/stories/${s.id}/view`, { method: 'POST' }).catch(() => undefined)}
            className="bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[3/4] bg-[#F7F1E8] dark:bg-[#26211E] relative">
              <img
                src={s.mediaUrl}
                alt={s.authorName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-display text-lg font-semibold">{s.authorName}</p>
                <p className="text-xs text-white/85">{s.city}</p>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <p className="text-sm">{s.caption}</p>
              <div className="flex items-center justify-between pt-2 border-t border-[#EAE0D5] dark:border-[#322B27] text-xs">
                <div className="flex items-center gap-2">
                  {s.reactions.map((r) => (
                    <button
                      key={r.emoji}
                      type="button"
                      onClick={() => reactStory(s.id, r.emoji)}
                      className="px-2 py-1 rounded border border-[#EAE0D5] dark:border-[#322B27] tabular-nums"
                    >
                      {r.emoji} {r.count}
                    </button>
                  ))}
                </div>
                {user?.id === s.profileId ? (
                  <button
                    type="button"
                    onClick={() => deleteStory(s.id)}
                    className="text-[#B22234] hover:underline"
                  >
                    Delete
                  </button>
                ) : (
                  <span className="text-[#6B625E] tabular-nums">{s.viewCount} views</span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function EventsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventRecord[]>([]);

  async function load() {
    const res = await apiFetch<{ events: EventRecord[] }>('/api/events');
    setEvents(res.events);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function toggleRsvp(id: string) {
    if (!user) {
      toast('Sign in to RSVP for community events.', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await apiFetch<{ rsvped: boolean }>(`/api/events/${id}/rsvp`, { method: 'POST' });
      toast(res.rsvped ? 'RSVP confirmed.' : 'RSVP cancelled.', 'success');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'RSVP failed', 'error');
    }
  }

  async function checkIn(id: string) {
    try {
      await apiFetch(`/api/events/${id}/checkin`, { method: 'POST' });
      toast('Checked in to event.', 'success');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Check-in failed', 'error');
    }
  }

  const visibleEvents = slug ? events.filter((e) => e.slug === slug || e.id === slug) : events;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Verified Community Events</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Admin-moderated public meetups in Zirakpur and Chandigarh with transparent capacity and QR check-in.
        </p>
      </div>

      <div className="space-y-5">
        {visibleEvents.map((evt) => {
          const isRsvped = user ? evt.rsvpUserIds.includes(user.id) : false;
          const isCheckedIn = user ? evt.checkedInUserIds.includes(user.id) : false;
          return (
            <div
              key={evt.id}
              className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">
                    {evt.city} · {evt.status}
                  </p>
                  <Link to={`/events/${evt.slug}`} className="font-display text-2xl font-semibold hover:underline">
                    {evt.title}
                  </Link>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(evt.dateTime).toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {evt.venue}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {evt.rsvpUserIds.length} / {evt.capacity} RSVPs
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleRsvp(evt.id)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      isRsvped
                        ? 'border border-[#EAE0D5] dark:border-[#322B27]'
                        : 'bg-[#B22234] text-white'
                    }`}
                  >
                    {isRsvped ? 'Cancel RSVP' : 'RSVP Now'}
                  </button>
                  {isRsvped && !isCheckedIn && (
                    <button
                      type="button"
                      onClick={() => checkIn(evt.id)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#242424] dark:bg-white text-white dark:text-[#141110]"
                    >
                      Check In
                    </button>
                  )}
                  {isCheckedIn && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Checked In
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">{evt.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MembershipPage() {
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const [gatewayConfigured, setGatewayConfigured] = useState<boolean | null>(null);
  const [checkoutStatus, setCheckoutStatus] = useState('');

  useEffect(() => {
    apiFetch<{ paymentGatewayConfigured: boolean }>('/api/membership/status')
      .then((res) => setGatewayConfigured(res.paymentGatewayConfigured))
      .catch(() => setGatewayConfigured(false));
  }, []);

  async function handleCheckout(tier: string) {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await apiFetch('/api/membership/checkout', {
        method: 'POST',
        body: JSON.stringify({ tier }),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment configuration required.';
      setCheckoutStatus(msg);
      toast(msg, 'info');
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">Membership Plans</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Essential safety tools, blocking, reporting, Date Safety plans, and direct Telegram/Calling connections are free for every member.
        </p>
      </div>

      {gatewayConfigured === false && (
        <div className="p-4 rounded-xl bg-[#F7F1E8] dark:bg-[#26211E] border border-[#EAE0D5] dark:border-[#322B27] text-sm">
          <p className="font-semibold">Payment Gateway Status: Configuration Required</p>
          <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            Paid Gold and Platinum checkout requires server-side Razorpay keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET). No simulated charges are performed.
          </p>
        </div>
      )}

      {checkoutStatus && (
        <div role="status" className="p-4 rounded-xl border border-[#B22234]/40 bg-[#B22234]/5 text-sm">
          {checkoutStatus}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MEMBERSHIP_TIERS.map((tier) => (
          <div
            key={tier.id}
            className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-medium text-[#6B625E] dark:text-[#B6AAA3]">{tier.audience}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">{tier.name}</h2>
              <p className="mt-2 text-xl font-bold tabular-nums text-[#B22234] dark:text-[#E14E5F]">
                {tier.priceInr}
              </p>
              <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">{tier.description}</p>
              <ul className="mt-5 space-y-2 text-xs text-[#242424] dark:text-[#F5EFEA]">
                {tier.limits.map((lim) => (
                  <li key={lim} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#B22234] shrink-0 mt-0.5" />
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-[#EAE0D5] dark:border-[#322B27]">
              {tier.id === 'Free' ? (
                <Link
                  to={user ? '/discover' : '/register'}
                  className="block w-full py-2.5 text-center text-sm font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
                >
                  {user ? 'Current Free Tier' : 'Join Free'}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCheckout(tier.id)}
                  className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white disabled:opacity-60"
                >
                  {gatewayConfigured ? `Upgrade to ${tier.name}` : 'Checkout Unavailable (Setup Required)'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SafetyCenterPage() {
  const { user, toast } = useApp();
  const [reports, setReports] = useState<ReportRecord[]>([]);

  async function load() {
    if (!user) return;
    const res = await apiFetch<{ reports: ReportRecord[] }>('/api/reports/my');
    setReports(res.reports);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, [user?.id]);

  async function appealReport(id: string) {
    await apiFetch(`/api/reports/${id}/appeal`, { method: 'POST' });
    toast('Appeal filed for human review.', 'success');
    load();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <div className="flex items-center gap-2 text-sm font-semibold text-[#B22234]">
          <Shield className="w-4 h-4" />
          <span>Free for Every Member</span>
        </div>
        <h1 className="mt-1 font-display text-3xl font-semibold">Safety Center & Trust Engine</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Manage safety reports, appeals, Date Safety check-ins, and account privacy protections.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/date-safety"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <h2 className="font-display text-xl font-semibold">Date Safety Planner</h2>
          <p className="mt-1.5 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Register trusted contacts, log meeting venue/time, and create expiring check-in links.
          </p>
        </Link>
        <Link
          to="/likes"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <h2 className="font-display text-xl font-semibold">Blocked Members</h2>
          <p className="mt-1.5 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            View or manage blocked profiles excluded from your discovery and chat lists.
          </p>
        </Link>
        <Link
          to="/contact"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <h2 className="font-display text-xl font-semibold">Support & Grievance</h2>
          <p className="mt-1.5 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Contact the safety and grievance team directly with urgent concerns.
          </p>
        </Link>
      </div>

      {user && (
        <div className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
          <h2 className="font-display text-xl font-semibold mb-4">Your Safety Reports & Appeals</h2>
          {reports.length === 0 ? (
            <p className="text-sm text-[#6B625E]">You have not filed any safety reports.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-lg bg-[#FEFAF5] dark:bg-[#141110] border border-[#EAE0D5] dark:border-[#322B27] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {rep.category} · Target {rep.targetProfileId}
                    </p>
                    <p className="text-xs text-[#6B625E] mt-1">{rep.details}</p>
                    {rep.resolutionNote && (
                      <p className="text-xs text-[#B22234] mt-1">Note: {rep.resolutionNote}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold">{rep.status}</span>
                    {(rep.status === 'REJECTED' || rep.status === 'CLOSED') && (
                      <button
                        type="button"
                        onClick={() => appealReport(rep.id)}
                        className="px-3 py-1 text-xs font-semibold rounded border border-[#EAE0D5]"
                      >
                        Appeal
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function NotificationsPage() {
  const { user, notifications, refreshNotifications, toast } = useApp();

  async function markAllRead() {
    await apiFetch('/api/notifications/read-all', { method: 'POST' });
    await refreshNotifications();
    toast('All notifications marked read.', 'info');
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <Link to="/login" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold">Notifications</h1>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="text-xs font-semibold text-[#B22234] hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="text-sm text-[#6B625E]">No notifications yet.</p>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Link
              key={n.id}
              to={n.href}
              className={`block p-4 rounded-xl border ${
                n.read
                  ? 'bg-white dark:bg-[#1D1917] border-[#EAE0D5] dark:border-[#322B27]'
                  : 'bg-[#F7F1E8] dark:bg-[#26211E] border-[#B22234]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-semibold">{n.title}</p>
                <span className="text-[11px] text-[#6B625E] tabular-nums">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">{n.body}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function DateSafetyPage() {
  const { user, toast } = useApp();
  const [plans, setPlans] = useState<DatePlanRecord[]>([]);
  const [contacts, setContacts] = useState<TrustedContactRecord[]>([]);

  const [cName, setCName] = useState('');
  const [cRel, setCRel] = useState('Friend');
  const [cPhone, setCPhone] = useState('');

  const [matchName, setMatchName] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('Zirakpur');
  const [dateTime, setDateTime] = useState('');
  const [trustedName, setTrustedName] = useState('');
  const [trustedPhone, setTrustedPhone] = useState('');

  async function load() {
    if (!user) return;
    const res = await apiFetch<{ plans: DatePlanRecord[]; contacts: TrustedContactRecord[] }>('/api/date-safety');
    setPlans(res.plans);
    setContacts(res.contacts);
    if (res.contacts[0] && !trustedName) {
      setTrustedName(res.contacts[0].name);
      setTrustedPhone(res.contacts[0].phone);
    }
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, [user?.id]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <h1 className="font-display text-2xl font-semibold">Date Safety Planner</h1>
        <p className="mt-2 text-sm text-[#6B625E]">Sign in to create private check-in plans and trusted contacts.</p>
        <Link to="/login" className="inline-block mt-4 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
          Sign In
        </Link>
      </div>
    );
  }

  async function addContact(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/api/date-safety/contacts', {
        method: 'POST',
        body: JSON.stringify({ name: cName, relationship: cRel, phone: cPhone }),
      });
      setCName('');
      setCPhone('');
      toast('Trusted contact saved.', 'success');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save contact', 'error');
    }
  }

  async function removeContact(id: string) {
    await apiFetch(`/api/date-safety/contacts/${id}`, { method: 'DELETE' });
    load();
  }

  async function createPlan(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/api/date-safety/plans', {
        method: 'POST',
        body: JSON.stringify({
          matchProfileName: matchName,
          venue,
          city,
          dateTime,
          trustedContactName: trustedName,
          trustedContactPhone: trustedPhone,
        }),
      });
      setMatchName('');
      setVenue('');
      toast('Date safety plan created with 24h expiring share link.', 'success');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to create plan', 'error');
    }
  }

  async function checkInSafe(id: string) {
    await apiFetch(`/api/date-safety/plans/${id}/checkin`, { method: 'POST' });
    toast('Marked checked in safe!', 'success');
    load();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Date Safety Planner</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Private meeting plans and expiring check-in links shared only with your chosen trusted contact.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trusted Contacts */}
        <div className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-5">
          <h2 className="font-display text-xl font-semibold">Trusted Contacts</h2>
          <form onSubmit={addContact} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Contact name"
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
              <input
                type="text"
                required
                placeholder="Relationship"
                value={cRel}
                onChange={(e) => setCRel(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="tel"
                required
                placeholder="Phone (+91 ...)"
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
              <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#242424] text-white dark:bg-white dark:text-[#141110]">
                Add Contact
              </button>
            </div>
          </form>

          <div className="space-y-2">
            {contacts.map((c) => (
              <div key={c.id} className="p-3 rounded-lg bg-[#FEFAF5] dark:bg-[#141110] flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{c.name} · {c.relationship}</p>
                  <p className="text-xs text-[#6B625E] tabular-nums">{c.phone}</p>
                </div>
                <button type="button" onClick={() => removeContact(c.id)} aria-label="Remove contact" className="text-[#B22234]">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Create Date Plan */}
        <div className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-4">
          <h2 className="font-display text-xl font-semibold">Log a Date Plan</h2>
          <form onSubmit={createPlan} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Who are you meeting?"
              value={matchName}
              onChange={(e) => setMatchName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Public café / venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <input
              type="datetime-local"
              required
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Trusted contact name"
                value={trustedName}
                onChange={(e) => setTrustedName(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
              <input
                type="tel"
                required
                placeholder="Trusted contact phone"
                value={trustedPhone}
                onChange={(e) => setTrustedPhone(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
              Save Plan & Generate Expiring Link
            </button>
          </form>
        </div>
      </div>

      {plans.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold">Your Scheduled Plans</h2>
          {plans.map((p) => {
            const shareUrl = `${window.location.origin}/date-safety/share/${p.shareToken}`;
            return (
              <div
                key={p.id}
                className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold">
                    Meeting {p.matchProfileName} at {p.venue}, {p.city}
                  </p>
                  <p className="text-xs text-[#6B625E] mt-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5 inline mr-1" />
                    {new Date(p.dateTime).toLocaleString()} · Trusted: {p.trustedContactName}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(shareUrl);
                      toast('Expiring safety link copied.', 'info');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </button>
                  <button
                    type="button"
                    disabled={p.checkedInSafe}
                    onClick={() => checkInSafe(p.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg ${
                      p.checkedInSafe ? 'bg-emerald-700 text-white' : 'bg-[#B22234] text-white'
                    }`}
                  >
                    {p.checkedInSafe ? 'Checked In Safe' : 'Check In Safe'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DateSafetyShareView() {
  const { token } = useParams<{ token: string }>();
  const [plan, setPlan] = useState<{
    matchProfileName: string;
    venue: string;
    city: string;
    dateTime: string;
    checkedInSafe: boolean;
    shareExpiresAt: string;
  } | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!token) return;
    apiFetch<{ plan: typeof plan }>(`/api/date-safety/share/${token}`)
      .then((res) => setPlan(res.plan))
      .catch((e) => setErr(e instanceof Error ? e.message : 'Expired link'));
  }, [token]);

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
        <h1 className="font-display text-2xl font-semibold">Date Safety Check-In</h1>
        {err ? (
          <p className="mt-3 text-sm text-[#B22234]">{err}</p>
        ) : !plan ? (
          <p className="mt-3 text-sm text-[#6B625E]">Loading plan...</p>
        ) : (
          <div className="mt-4 space-y-2 text-sm">
            <p><strong>Meeting:</strong> {plan.matchProfileName}</p>
            <p><strong>Venue:</strong> {plan.venue}, {plan.city}</p>
            <p className="tabular-nums"><strong>Time:</strong> {new Date(plan.dateTime).toLocaleString()}</p>
            <p className="pt-2 font-semibold text-[#B22234]">
              Status: {plan.checkedInSafe ? 'Checked In Safe' : 'Pending Check-In'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { user, setUserState, logout, toast } = useApp();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <Link to="/login" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
          Sign In
        </Link>
      </div>
    );
  }

  async function toggleSetting(key: 'showAge' | 'showCityOnly' | 'allowContactShareAfterMatch' | 'discoverable') {
    if (!user) return;
    const updated = { ...user.privacySettings, [key]: !user.privacySettings[key] };
    const res = await apiFetch<{ user: NonNullable<typeof user> }>('/api/me', {
      method: 'PATCH',
      body: JSON.stringify({ privacySettings: updated }),
    });
    setUserState(res.user);
    toast('Privacy setting saved.', 'success');
  }

  async function downloadExport() {
    const data = await apiFetch('/api/privacy/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Cashoopay-Service-data-${user?.username || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Personal data export downloaded.', 'success');
  }

  async function deleteAccount() {
    await apiFetch('/api/privacy/account', { method: 'DELETE' });
    await logout();
    toast('Your account and personal data have been permanently deleted.', 'info');
    navigate('/');
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <h1 className="font-display text-3xl font-semibold">Privacy, Security & Data Settings</h1>

      <div className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-4">
        <h2 className="font-display text-xl font-semibold">Visibility Controls</h2>
        <label className="flex items-center justify-between gap-4 text-sm cursor-pointer">
          <span>Show calculated age on profile</span>
          <input
            type="checkbox"
            checked={user.privacySettings.showAge}
            onChange={() => toggleSetting('showAge')}
          />
        </label>
        <label className="flex items-center justify-between gap-4 text-sm cursor-pointer">
          <span>Show approximate city/locality only (never exact address)</span>
          <input
            type="checkbox"
            checked={user.privacySettings.showCityOnly}
            onChange={() => toggleSetting('showCityOnly')}
          />
        </label>
        <label className="flex items-center justify-between gap-4 text-sm cursor-pointer">
          <span>Keep profile discoverable</span>
          <input
            type="checkbox"
            checked={user.privacySettings.discoverable}
            onChange={() => toggleSetting('discoverable')}
          />
        </label>
      </div>

      <div className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-4">
        <h2 className="font-display text-xl font-semibold">DPDP Data Access & Deletion</h2>
        <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Download a full copy of your account, matches, messages, and safety records, or delete your account permanently.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={downloadExport}
            className="px-4 py-2 text-sm font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
          >
            Download My Data (JSON)
          </button>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="px-4 py-2 text-sm font-semibold rounded-lg text-[#B22234] border border-[#B22234]/40"
            >
              Delete Account
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={deleteAccount}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
              >
                Confirm Permanent Deletion
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 text-xs rounded-lg border border-[#EAE0D5]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
