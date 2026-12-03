import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Flag,
  Heart,
  MessageCircle,
  Phone,
  ShieldAlert,
} from 'lucide-react';
import { TelegramIcon } from '../components/TelegramIcon.tsx';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch, recordContactClick } from '../lib/api.ts';
import type { EnrichedProfile } from '../components/ProfileCard.tsx';
import { ReportBlockModal } from '../components/ReportBlockModal.tsx';

export function ProfileDetailPage() {
  const { username } = useParams<{ username: string }>();
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<EnrichedProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState<'report' | 'block' | null>(null);

  async function loadProfile() {
    if (!username) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ profile: EnrichedProfile }>(`/api/profiles/${username}`);
      setProfile(res.profile);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, [username, user?.id]);

  async function handleLike() {
    if (!profile) return;
    if (!user) {
      toast('Sign in to send a like and unlock private chat.', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await apiFetch<{ newlyMatched: boolean; match: { id: string } | null }>(
        '/api/discover/like',
        {
          method: 'POST',
          body: JSON.stringify({ profileId: profile.id }),
        }
      );
      toast(
        res.newlyMatched
          ? `Mutual match with ${profile.displayName}. Opening private chat.`
          : `Liked ${profile.displayName}.`,
        'success'
      );
      await loadProfile();
      if (res.newlyMatched && res.match) {
        navigate(`/chat/${res.match.id}`);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to send like', 'error');
    }
  }

  async function handleSave() {
    if (!profile) return;
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await apiFetch<{ saved: boolean }>('/api/discover/save', {
        method: 'POST',
        body: JSON.stringify({ profileId: profile.id }),
      });
      toast(res.saved ? 'Profile saved.' : 'Removed from saved.', 'info');
      loadProfile();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save', 'error');
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-[480px] rounded-xl bg-[#F7F1E8] dark:bg-[#26211E]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">Profile not available</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          This profile may be hidden, blocked, or removed.
        </p>
        <Link
          to="/discover"
          className="inline-block mt-6 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
        >
          Back to Discover
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link
        to="/discover"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B625E] hover:text-[#242424] dark:text-[#B6AAA3] dark:hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Discover</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Portrait */}
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#EAE0D5] dark:border-[#322B27] bg-[#F7F1E8] dark:bg-[#26211E] aspect-[3/4]">
            <img
              src={profile.photoUrl}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>

          {/* Direct Telegram & Calling Card */}
          <div className="mt-4 p-4 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-3">
            <p className="text-xs font-medium text-[#6B625E] dark:text-[#B6AAA3]">
              Direct Connection · Telegram Channel · {profile.phoneNumber}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={profile.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => recordContactClick(profile.id, 'telegram')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg bg-[#0088CC] hover:bg-[#0077B3] text-white transition-colors"
              >
                <TelegramIcon className="w-4 h-4" />
                <span>Telegram</span>
              </a>
              <a
                href={profile.telUrl}
                onClick={() => recordContactClick(profile.id, 'call')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg bg-[#B22234] hover:bg-[#961B2B] dark:bg-[#D63A4C] dark:hover:bg-[#E14E5F] text-white transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call Now</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Profile Information */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-3xl font-semibold">{profile.displayName}</h1>
                  {profile.verificationStatus === 'VERIFIED' && (
                    <CheckCircle2 className="w-5 h-5 text-[#B22234]" aria-label="Verified 18+" />
                  )}
                </div>
                <p className="mt-1 text-sm text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
                  {profile.age !== null ? `${profile.age} years` : '18+ Verified'} · {profile.locality} ·{' '}
                  {profile.intention}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {profile.viewerState?.matchId ? (
                  <Link
                    to={`/chat/${profile.viewerState.matchId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#242424] dark:bg-white text-white dark:text-[#141110]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open Chat</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleLike}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg border transition-colors ${
                      profile.viewerState?.liked
                        ? 'bg-[#B22234]/10 border-[#B22234] text-[#B22234]'
                        : 'border-[#EAE0D5] dark:border-[#322B27] hover:border-[#B22234]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${profile.viewerState?.liked ? 'fill-current' : ''}`} />
                    <span>{profile.viewerState?.liked ? 'Liked' : 'Like & Match'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSave}
                  aria-label="Save profile"
                  className="p-2.5 rounded-lg border border-[#EAE0D5] dark:border-[#322B27] hover:bg-[#F7F1E8] dark:hover:bg-[#26211E]"
                >
                  <Bookmark className={`w-4 h-4 ${profile.viewerState?.saved ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-[#EAE0D5] dark:border-[#322B27]">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B625E] dark:text-[#B6AAA3] font-sans">
                About
              </h2>
              <p className="mt-2 text-base leading-relaxed">{profile.bio}</p>
            </div>

            <div className="mt-6 pt-6 border-t border-[#EAE0D5] dark:border-[#322B27] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">Languages</p>
                <p className="mt-1 font-medium">{profile.languages.join(' · ')}</p>
              </div>
              <div>
                <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">Interests</p>
                <p className="mt-1 font-medium">{profile.interests.join(' · ')}</p>
              </div>
            </div>

            {/* Prompts */}
            <div className="mt-6 pt-6 border-t border-[#EAE0D5] dark:border-[#322B27] space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B625E] dark:text-[#B6AAA3] font-sans">
                Conversation Prompts
              </h2>
              {profile.prompts.map((pr) => (
                <div key={pr.question} className="p-4 rounded-lg bg-[#FEFAF5] dark:bg-[#141110]">
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">{pr.question}</p>
                  <p className="mt-1 text-sm font-medium">{pr.answer}</p>
                </div>
              ))}
            </div>

            {/* Compatibility Breakdown */}
            <div className="mt-6 pt-6 border-t border-[#EAE0D5] dark:border-[#322B27]">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6B625E] dark:text-[#B6AAA3] font-sans">
                Preferences & Compatibility
              </h2>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-lg border border-[#EAE0D5] dark:border-[#322B27]">
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">Communication</p>
                  <p className="font-medium">{profile.questionnaire.communicationStyle}</p>
                </div>
                <div className="p-3 rounded-lg border border-[#EAE0D5] dark:border-[#322B27]">
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">Weekend Pace</p>
                  <p className="font-medium">{profile.questionnaire.weekendPace}</p>
                </div>
                <div className="p-3 rounded-lg border border-[#EAE0D5] dark:border-[#322B27]">
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">Relationship Pace</p>
                  <p className="font-medium">{profile.questionnaire.relationshipPace}</p>
                </div>
                <div className="p-3 rounded-lg border border-[#EAE0D5] dark:border-[#322B27]">
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">Core Priority</p>
                  <p className="font-medium">{profile.questionnaire.valuesPriority}</p>
                </div>
              </div>
              {profile.compatibility && (
                <div className="mt-4 p-4 rounded-lg bg-[#F7F1E8] dark:bg-[#26211E] text-sm">
                  <p className="font-semibold text-[#B22234] dark:text-[#E14E5F] tabular-nums">
                    {profile.compatibility.score}% questionnaire alignment
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
                    {profile.compatibility.factors.map((f) => (
                      <li key={f}>· {f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Safety Report / Block */}
            {user && (
              <div className="mt-6 pt-6 border-t border-[#EAE0D5] dark:border-[#322B27] flex flex-wrap items-center gap-4 text-xs">
                <button
                  type="button"
                  onClick={() => setModalMode('report')}
                  className="inline-flex items-center gap-1.5 text-[#6B625E] hover:text-[#B22234]"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalMode('block')}
                  className="inline-flex items-center gap-1.5 text-[#6B625E] hover:text-[#B22234]"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Block member</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {modalMode && (
        <ReportBlockModal
          profileId={profile.id}
          profileName={profile.displayName}
          mode={modalMode}
          onClose={() => setModalMode(null)}
          onCompleted={() => {
            if (modalMode === 'block') navigate('/discover');
          }}
        />
      )}
    </div>
  );
}
