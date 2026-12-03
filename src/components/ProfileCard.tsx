import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Heart, Phone, User as UserIcon } from 'lucide-react';
import { TelegramIcon } from './TelegramIcon.tsx';
import { useApp } from '../context/AppContext.tsx';
import { recordContactClick } from '../lib/api.ts';
import type { ProfileRecord } from '../shared/types.ts';

export interface EnrichedProfile extends ProfileRecord {
  compatibility?: { score: number; factors: string[] } | null;
  viewerState?: {
    liked: boolean;
    saved: boolean;
    matchId: string | null;
  } | null;
}

interface ProfileCardProps {
  profile: EnrichedProfile;
  onLike?: (profile: EnrichedProfile) => void;
  onSave?: (profile: EnrichedProfile) => void;
}

export function ProfileCard({ profile, onLike, onSave }: ProfileCardProps) {
  const { t } = useApp();
  const [imgError, setImgError] = useState(false);

  const liked = Boolean(profile.viewerState?.liked);
  const saved = Boolean(profile.viewerState?.saved);

  return (
    <article className="group bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      {/* Photo container */}
      <Link
        to={`/profile/${profile.username}`}
        className="relative block aspect-[3/4] bg-[#F7F1E8] dark:bg-[#26211E] overflow-hidden"
      >
        {!imgError ? (
          <img
            src={profile.photoUrl}
            alt={`${profile.displayName} in ${profile.locality}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#6B625E] dark:text-[#B6AAA3]">
            <UserIcon className="w-10 h-10 mb-2 opacity-60" />
            <span className="font-display text-lg font-semibold text-[#242424] dark:text-[#F5EFEA]">
              {profile.displayName}
            </span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-semibold leading-tight truncate">
              {profile.displayName}
            </h3>
            {profile.verificationStatus === 'VERIFIED' && (
              <CheckCircle2
                className="w-4 h-4 text-white shrink-0"
                aria-label="Verified 18+ member"
              />
            )}
          </div>
          <p className="mt-0.5 text-xs text-white/90 truncate tabular-nums">
            {profile.age !== null ? `${profile.age} yrs` : '18+ Verified'}
            <span aria-hidden="true"> · </span>
            {profile.locality}
          </p>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Unboxed zero-pill metadata line */}
          <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3] truncate">
            {profile.intention}
            <span aria-hidden="true"> · </span>
            {profile.languages.join(', ')}
          </p>

          <p className="mt-2 text-sm text-[#242424] dark:text-[#F5EFEA] line-clamp-2 leading-relaxed">
            {profile.bio}
          </p>

          {profile.compatibility && profile.compatibility.score > 0 && (
            <p className="mt-2 text-xs font-medium text-[#A93C2A] dark:text-[#E14E5F] tabular-nums">
              {profile.compatibility.score}% questionnaire alignment
            </p>
          )}
        </div>

        {/* Actions: Direct Telegram + Direct Call + Member Like/Save */}
        <div className="space-y-2 pt-2 border-t border-[#EAE0D5] dark:border-[#322B27]">
          <div className="grid grid-cols-2 gap-2">
            <a
              href={profile.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => recordContactClick(profile.id, 'telegram')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#0088CC] hover:bg-[#0077B3] text-white transition-colors whitespace-nowrap"
            >
              <TelegramIcon className="w-4 h-4 shrink-0" />
              <span>{t.telegramBtn}</span>
            </a>

            <a
              href={profile.telUrl}
              onClick={() => recordContactClick(profile.id, 'call')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#B22234] hover:bg-[#961B2B] dark:bg-[#D63A4C] dark:hover:bg-[#E14E5F] text-white transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{t.callBtn}</span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {onLike && (
                <button
                  type="button"
                  onClick={() => onLike(profile)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-md border transition-colors ${
                    liked
                      ? 'bg-[#B22234]/10 border-[#B22234] text-[#B22234] dark:text-[#E14E5F] dark:border-[#E14E5F]'
                      : 'border-[#EAE0D5] dark:border-[#322B27] text-[#6B625E] dark:text-[#B6AAA3] hover:text-[#242424] dark:hover:text-white'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                  <span>{liked ? t.likedBtn : t.likeBtn}</span>
                </button>
              )}
              {onSave && (
                <button
                  type="button"
                  onClick={() => onSave(profile)}
                  aria-label={saved ? 'Remove bookmark' : 'Save profile'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-md border transition-colors ${
                    saved
                      ? 'bg-[#242424] text-white border-[#242424] dark:bg-white dark:text-[#141110]'
                      : 'border-[#EAE0D5] dark:border-[#322B27] text-[#6B625E] dark:text-[#B6AAA3] hover:text-[#242424] dark:hover:text-white'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>

            <Link
              to={`/profile/${profile.username}`}
              className="text-xs font-medium text-[#6B625E] dark:text-[#B6AAA3] hover:text-[#B22234] dark:hover:text-[#E14E5F] hover:underline whitespace-nowrap"
            >
              {t.viewProfileBtn}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
