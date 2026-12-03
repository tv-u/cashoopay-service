import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Flag,
  MessageCircle,
  Paperclip,
  Phone,
  ShieldAlert,
  Smile,
  UserX,
  Video,
} from 'lucide-react';
import { TelegramIcon } from '../components/TelegramIcon.tsx';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch, recordContactClick } from '../lib/api.ts';
import { ProfileCard, type EnrichedProfile } from '../components/ProfileCard.tsx';
import { ReportBlockModal } from '../components/ReportBlockModal.tsx';
import type { MatchRecord, MessageRecord, ProfileRecord } from '../shared/types.ts';

export function LikesPage() {
  const { user, toast } = useApp();
  const [tab, setTab] = useState<'liked' | 'saved' | 'blocked'>('liked');
  const [liked, setLiked] = useState<{ id: string; profile: EnrichedProfile }[]>([]);
  const [saved, setSaved] = useState<{ id: string; profile: EnrichedProfile }[]>([]);
  const [blocked, setBlocked] = useState<{ id: string; targetProfileId: string; profile: ProfileRecord | null }[]>([]);

  async function load() {
    if (!user) return;
    try {
      const res = await apiFetch<{
        liked: { id: string; profile: EnrichedProfile }[];
        saved: { id: string; profile: EnrichedProfile }[];
        blocked: { id: string; targetProfileId: string; profile: ProfileRecord | null }[];
      }>('/api/likes');
      setLiked(res.liked);
      setSaved(res.saved);
      setBlocked(res.blocked);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    load();
  }, [user?.id]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <h1 className="font-display text-2xl font-semibold">Likes & Saved Profiles</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Sign in to view profiles you have liked, saved, or blocked.
        </p>
        <Link
          to="/login"
          className="inline-block mt-5 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  async function unblock(profileId: string) {
    await apiFetch(`/api/discover/block/${profileId}`, { method: 'DELETE' });
    toast('Profile unblocked.', 'info');
    load();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <h1 className="font-display text-3xl font-semibold">Likes & Bookmarks</h1>
        <div className="flex items-center gap-1 p-1 bg-[#F7F1E8] dark:bg-[#26211E] rounded-lg">
          {(
            [
              { key: 'liked', label: `Liked (${liked.length})` },
              { key: 'saved', label: `Saved (${saved.length})` },
              { key: 'blocked', label: `Blocked (${blocked.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md tabular-nums ${
                tab === item.key
                  ? 'bg-white dark:bg-[#1D1917] text-[#242424] dark:text-white shadow-sm'
                  : 'text-[#6B625E]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'liked' &&
        (liked.length === 0 ? (
          <p className="text-sm text-[#6B625E]">You have not liked any profiles yet. Visit Discover to connect.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {liked.map((item) => (
              <ProfileCard key={item.id} profile={item.profile} />
            ))}
          </div>
        ))}

      {tab === 'saved' &&
        (saved.length === 0 ? (
          <p className="text-sm text-[#6B625E]">No saved profiles yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {saved.map((item) => (
              <ProfileCard key={item.id} profile={item.profile} />
            ))}
          </div>
        ))}

      {tab === 'blocked' &&
        (blocked.length === 0 ? (
          <p className="text-sm text-[#6B625E]">You have no blocked profiles.</p>
        ) : (
          <div className="space-y-3 max-w-xl">
            {blocked.map((b) => (
              <div
                key={b.id}
                className="p-4 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-medium">{b.profile?.displayName || b.targetProfileId}</p>
                  <p className="text-xs text-[#6B625E]">{b.profile?.locality || 'Blocked member'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => unblock(b.targetProfileId)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}

interface MatchWithProfile extends MatchRecord {
  profile: ProfileRecord;
  lastMessage: MessageRecord | null;
  messageCount: number;
}

export function MatchesPage() {
  const { user, toast } = useApp();
  const [matches, setMatches] = useState<MatchWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch<{ matches: MatchWithProfile[] }>('/api/matches');
      setMatches(res.matches);
    } catch {
      setMatches([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [user?.id]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <h1 className="font-display text-2xl font-semibold">Mutual Matches</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Sign in to view mutual matches and open private chats. You can still connect directly via Telegram or Call from any profile in Discover.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/login" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
            Sign In
          </Link>
          <Link to="/discover" className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#EAE0D5]">
            Browse Profiles
          </Link>
        </div>
      </div>
    );
  }

  async function unmatch(matchId: string, name: string) {
    await apiFetch(`/api/matches/${matchId}/unmatch`, { method: 'POST' });
    toast(`Unmatched ${name}. Chat access closed.`, 'info');
    load();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold">Your Mutual Matches</h1>
          <p className="mt-1 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Private chat opens only on mutual interest. Direct Telegram & Calling remain available on every match.
          </p>
        </div>
        <Link
          to="/discover"
          className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
        >
          Discover More
        </Link>
      </div>

      {loading ? (
        <div className="h-48 rounded-xl bg-[#F7F1E8] dark:bg-[#26211E]" />
      ) : matches.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
          <h2 className="font-display text-xl font-semibold">No mutual matches yet</h2>
          <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Like profiles in Discover to start a private conversation.
          </p>
          <Link
            to="/discover"
            className="inline-block mt-4 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
          >
            Explore Profiles
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {matches.map((m) => (
            <div
              key={m.id}
              className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex gap-4"
            >
              <Link to={`/profile/${m.profile.username}`} className="w-24 h-32 shrink-0 rounded-lg overflow-hidden">
                <img
                  src={m.profile.photoUrl}
                  alt={m.profile.displayName}
                  className="w-full h-full object-cover object-top"
                />
              </Link>
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold truncate">{m.profile.displayName}</h2>
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
                    {m.profile.ageLabel} · {m.profile.locality} · {m.compatibilityScore}% match
                  </p>
                  <p className="mt-2 text-xs text-[#6B625E] dark:text-[#B6AAA3] truncate">
                    {m.lastMessage ? m.lastMessage.text || 'Attachment sent' : 'No messages yet — say hello!'}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link
                    to={`/chat/${m.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#242424] dark:bg-white text-white dark:text-[#141110]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Chat</span>
                  </Link>
                  <a
                    href={m.profile.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => recordContactClick(m.profile.id, 'telegram')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0088CC] text-white"
                  >
                    <TelegramIcon className="w-3.5 h-3.5" />
                    <span>Telegram</span>
                  </a>
                  <a
                    href={m.profile.telUrl}
                    onClick={() => recordContactClick(m.profile.id, 'call')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#B22234] text-white"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => unmatch(m.id, m.profile.displayName)}
                    className="text-xs text-[#6B625E] hover:text-[#B22234] ml-auto"
                  >
                    Unmatch
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ChatPage() {
  const { matchId } = useParams<{ matchId?: string }>();
  const { user, toast } = useApp();
  const navigate = useNavigate();

  const [matches, setMatches] = useState<MatchWithProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<ProfileRecord | null>(null);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<MessageRecord | null>(null);
  const [attachment, setAttachment] = useState<MessageRecord['attachment']>();
  const [turnConfigured, setTurnConfigured] = useState(false);
  const [modalMode, setModalMode] = useState<'report' | 'block' | null>(null);

  useEffect(() => {
    apiFetch<{ integrations: { turnConfigured: boolean } }>('/api/health')
      .then((res) => setTurnConfigured(res.integrations.turnConfigured))
      .catch(() => undefined);
  }, []);

  async function loadThread() {
    if (!user) return;
    try {
      const mRes = await apiFetch<{ matches: MatchWithProfile[] }>('/api/matches');
      setMatches(mRes.matches);
      const targetId = matchId || mRes.matches[0]?.id;
      if (targetId) {
        const cRes = await apiFetch<{ profile: ProfileRecord; messages: MessageRecord[] }>(
          `/api/chats/${targetId}`
        );
        setActiveProfile(cRes.profile);
        setMessages(cRes.messages);
      } else {
        setActiveProfile(null);
        setMessages([]);
      }
    } catch {
      setActiveProfile(null);
    }
  }

  useEffect(() => {
    loadThread();
    const interval = setInterval(loadThread, 5000);
    return () => clearInterval(interval);
  }, [user?.id, matchId]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <h1 className="font-display text-2xl font-semibold">Private Chats</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Sign in to open mutual-match conversations.
        </p>
        <Link to="/login" className="inline-block mt-4 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
          Sign In
        </Link>
      </div>
    );
  }

  const currentMatchId = matchId || matches[0]?.id;

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') && !file.type.startsWith('audio/')) {
      toast('Only image or audio attachments are supported.', 'error');
      return;
    }
    if (file.size > 1_800_000) {
      toast('Attachment size limit is 1.8 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment({
          name: file.name,
          mimeType: file.type,
          size: file.size,
          dataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!currentMatchId) return;
    try {
      await apiFetch(`/api/chats/${currentMatchId}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          text,
          replyToMessageId: replyTo?.id,
          attachment,
        }),
      });
      setText('');
      setReplyTo(null);
      setAttachment(undefined);
      loadThread();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Message failed', 'error');
    }
  }

  async function reactToMessage(msgId: string, emoji: string) {
    if (!currentMatchId) return;
    await apiFetch(`/api/chats/${currentMatchId}/messages/${msgId}/react`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
    loadThread();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
        {/* Match List Sidebar */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl p-4">
          <h1 className="font-display text-xl font-semibold mb-4">Conversations</h1>
          {matches.length === 0 ? (
            <p className="text-xs text-[#6B625E]">
              No active mutual matches yet. Like a profile in Discover first.
            </p>
          ) : (
            <div className="space-y-2">
              {matches.map((m) => (
                <Link
                  key={m.id}
                  to={`/chat/${m.id}`}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${
                    m.id === currentMatchId
                      ? 'bg-[#F7F1E8] dark:bg-[#26211E] border-[#B22234]'
                      : 'border-transparent hover:bg-[#FEFAF5] dark:hover:bg-[#141110]'
                  }`}
                >
                  <img
                    src={m.profile.photoUrl}
                    alt={m.profile.displayName}
                    className="w-11 h-11 rounded-lg object-cover object-top"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{m.profile.displayName}</p>
                    <p className="text-xs text-[#6B625E] truncate">
                      {m.lastMessage ? m.lastMessage.text || 'Attachment' : m.profile.locality}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </aside>

        {/* Thread Window */}
        <section className="lg:col-span-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex flex-col">
          {!activeProfile ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <p className="font-display text-xl font-semibold">Select a mutual match to start chatting</p>
              <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
                Or browse all 14 profiles in Discover to connect on Telegram or Call directly.
              </p>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-[#EAE0D5] dark:border-[#322B27] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={activeProfile.photoUrl}
                    alt={activeProfile.displayName}
                    className="w-10 h-10 rounded-lg object-cover object-top"
                  />
                  <div>
                    <Link to={`/profile/${activeProfile.username}`} className="font-display text-lg font-semibold hover:underline">
                      {activeProfile.displayName}
                    </Link>
                    <p className="text-xs text-[#6B625E]">{activeProfile.locality}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={activeProfile.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => recordContactClick(activeProfile.id, 'telegram')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0088CC] text-white"
                  >
                    <TelegramIcon className="w-3.5 h-3.5" />
                    <span>Telegram</span>
                  </a>
                  <a
                    href={activeProfile.telUrl}
                    onClick={() => recordContactClick(activeProfile.id, 'call')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#B22234] text-white"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      toast(
                        turnConfigured
                          ? 'In-app WebRTC session ready.'
                          : 'WebRTC STUN/TURN server not configured — use the direct Call Now button (+919728199145).',
                        'info'
                      )
                    }
                    title="In-app video call status"
                    className="p-2 rounded-lg border border-[#EAE0D5] dark:border-[#322B27] text-[#6B625E]"
                  >
                    <Video className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalMode('report')}
                    aria-label="Report"
                    className="p-2 rounded-lg border border-[#EAE0D5] dark:border-[#322B27] text-[#6B625E]"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalMode('block')}
                    aria-label="Block"
                    className="p-2 rounded-lg border border-[#EAE0D5] dark:border-[#322B27] text-[#6B625E]"
                  >
                    <ShieldAlert className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[420px]">
                {messages.length === 0 && (
                  <p className="text-center text-xs text-[#6B625E] py-8">
                    No messages yet. Write a respectful introduction or click Telegram / Call above.
                  </p>
                )}
                {messages.map((msg) => (
                  <div key={msg.id} className="flex flex-col items-end">
                    <div className="max-w-md p-3 rounded-xl bg-[#B22234] text-white text-sm">
                      {msg.replyToMessageId && (
                        <p className="text-[11px] opacity-80 mb-1">Replying to earlier message</p>
                      )}
                      {msg.attachment && msg.attachment.mimeType.startsWith('image/') && (
                        <img
                          src={msg.attachment.dataUrl}
                          alt={msg.attachment.name}
                          className="rounded-lg mb-2 max-h-48 object-cover"
                        />
                      )}
                      {msg.text && <p>{msg.text}</p>}
                      <div className="mt-1.5 flex items-center justify-end gap-2 text-[11px] opacity-80 tabular-nums">
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <button type="button" onClick={() => setReplyTo(msg)} className="underline">
                          Reply
                        </button>
                        <button type="button" onClick={() => reactToMessage(msg.id, '❤️')}>
                          ❤️
                        </button>
                      </div>
                    </div>
                    {msg.reactions.length > 0 && (
                      <div className="mt-0.5 text-xs">
                        {msg.reactions.map((r, i) => (
                          <span key={i}>{r.emoji}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={sendMessage} className="p-4 border-t border-[#EAE0D5] dark:border-[#322B27] space-y-2">
                {replyTo && (
                  <div className="flex items-center justify-between text-xs bg-[#F7F1E8] dark:bg-[#26211E] px-3 py-1.5 rounded-md">
                    <span>Replying to: {replyTo.text.slice(0, 60)}</span>
                    <button type="button" onClick={() => setReplyTo(null)} className="underline">
                      Cancel
                    </button>
                  </div>
                )}
                {attachment && (
                  <div className="flex items-center justify-between text-xs bg-[#F7F1E8] dark:bg-[#26211E] px-3 py-1.5 rounded-md">
                    <span>Attached: {attachment.name}</span>
                    <button type="button" onClick={() => setAttachment(undefined)} className="underline">
                      Remove
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <label className="p-2.5 rounded-lg border border-[#EAE0D5] dark:border-[#322B27] cursor-pointer">
                    <Paperclip className="w-4 h-4 text-[#6B625E]" />
                    <input type="file" accept="image/*,audio/*" onChange={handleFileSelect} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={() => setText((prev) => `${prev} 😊`.trimStart())}
                    aria-label="Add smile emoji"
                    className="p-2.5 rounded-lg border border-[#EAE0D5] dark:border-[#322B27]"
                  >
                    <Smile className="w-4 h-4 text-[#6B625E]" />
                  </button>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write a message..."
                    className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
                  >
                    Send
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>

      {modalMode && activeProfile && (
        <ReportBlockModal
          profileId={activeProfile.id}
          profileName={activeProfile.displayName}
          mode={modalMode}
          onClose={() => setModalMode(null)}
          onCompleted={() => {
            if (modalMode === 'block') navigate('/matches');
          }}
        />
      )}
    </div>
  );
}

export function UnmatchedGuardNotice() {
  return (
    <div className="p-6 text-center">
      <UserX className="w-8 h-8 mx-auto text-[#6B625E]" />
    </div>
  );
}
