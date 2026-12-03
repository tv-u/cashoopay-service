import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Edit3, LogOut, ShieldCheck, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch } from '../lib/api.ts';
import type {
  CompatibilityAnswers,
  RelationshipIntention,
  UserAccount,
  VerificationRequestRecord,
} from '../shared/types.ts';

const INTEREST_OPTIONS = [
  'Coffee Chats',
  'Music',
  'Long Drives',
  'Reading',
  'Cinema',
  'Cooking',
  'Travel',
  'Photography',
  'Fitness',
  'Art & Design',
];

export function OnboardingPage() {
  const { user, setUserState, toast } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(user?.onboardingStep || 1);
  const [saving, setSaving] = useState(false);

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [city, setCity] = useState(user?.city || 'Zirakpur');
  const [locality, setLocality] = useState(user?.locality || '');
  const [gender, setGender] = useState(user?.gender || 'Man');
  const [lookingFor, setLookingFor] = useState(user?.lookingFor || 'Women');
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [interests, setInterests] = useState<string[]>(user?.interests || ['Music', 'Coffee Chats']);
  const [languages, setLanguages] = useState<string[]>(user?.languages || ['English', 'Hindi']);
  const [intention, setIntention] = useState<RelationshipIntention>(
    user?.intention || 'Meaningful Relationship'
  );
  const [prompt1, setPrompt1] = useState(user?.prompts?.[0]?.answer || '');
  const [prompt2, setPrompt2] = useState(user?.prompts?.[1]?.answer || '');
  const [questionnaire, setQuestionnaire] = useState<CompatibilityAnswers>(
    user?.questionnaire || {
      communicationStyle: 'Balanced check-ins',
      weekendPace: 'Long drives & cafés',
      relationshipPace: 'Natural chemistry',
      valuesPriority: 'Trust & honesty',
    }
  );
  const [showAge, setShowAge] = useState(user?.privacySettings?.showAge ?? true);
  const [discoverable, setDiscoverable] = useState(user?.privacySettings?.discoverable ?? true);
  const [publishConsent, setPublishConsent] = useState(false);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <h1 className="font-display text-2xl font-semibold">Sign in to continue onboarding</h1>
        <Link
          to="/login"
          className="inline-block mt-4 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Please upload a JPG, PNG, or WebP image file.', 'error');
      return;
    }
    if (file.size > 1_200_000) {
      toast('Image must be under 1.2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function toggleItem(list: string[], setList: (v: string[]) => void, item: string) {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  }

  async function saveProgress(nextStep: number, complete = false) {
    setSaving(true);
    try {
      const res = await apiFetch<{ user: UserAccount }>('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName,
          city,
          locality: locality || city,
          gender,
          lookingFor,
          photoUrl,
          bio,
          interests,
          languages,
          intention,
          prompts: [
            { question: 'A weekend I enjoy', answer: prompt1 },
            { question: 'What matters most in a connection', answer: prompt2 },
          ],
          questionnaire,
          privacySettings: {
            showAge,
            showCityOnly: true,
            allowContactShareAfterMatch: true,
            discoverable,
          },
          onboardingStep: nextStep,
          onboardingCompleted: complete,
        }),
      });
      setUserState(res.user);
      if (complete) {
        toast('Onboarding completed! Explore compatible profiles in Discover.', 'success');
        navigate('/discover');
      } else {
        setStep(nextStep);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save step', 'error');
    } finally {
      setSaving(false);
    }
  }

  const stepLabels = [
    'Basic Details',
    'Gender & Preferences',
    'Profile Photo',
    'About Me & Interests',
    'Relationship Intentions',
    'Conversation Prompts',
    'Compatibility Questionnaire',
    'Languages',
    'Profile Preview & Privacy',
    'Consent & Publish',
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-6">
        <p className="text-xs font-medium text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
          Step {step} of 10 · {stepLabels[step - 1]}
        </p>
        <div className="mt-2 h-1.5 w-full bg-[#EAE0D5] dark:bg-[#322B27] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#B22234] transition-all duration-200"
            style={{ width: `${(step / 10) * 100}%` }}
          />
        </div>
      </div>

      <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-6">
        <h1 className="font-display text-2xl font-semibold">{stepLabels[step - 1]}</h1>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Approximate Locality</label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. VIP Road, Baltana"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
                />
              </div>
            </div>
            <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
              Verified age on file: {user.age} years (DOB remains private)
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Man">Man</option>
                <option value="Woman">Woman</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Interested in meeting</label>
              <select
                value={lookingFor}
                onChange={(e) => setLookingFor(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Women">Women</option>
                <option value="Men">Men</option>
                <option value="Everyone">Everyone</option>
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">
              Upload a clear personal photo (JPG/PNG/WebP, max 1.2 MB). Never upload photos you do not own.
            </p>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-sm" />
            {photoUrl && (
              <img
                src={photoUrl}
                alt="Profile preview"
                className="w-32 h-40 object-cover rounded-lg border border-[#EAE0D5]"
              />
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">About me</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share a genuine introduction about your lifestyle, interests, and what you enjoy..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Interests</label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(interests, setInterests, item)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                      interests.includes(item)
                        ? 'bg-[#B22234] text-white border-[#B22234]'
                        : 'border-[#EAE0D5] dark:border-[#322B27]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3">
            {(
              [
                'Long-term Relationship',
                'Meaningful Relationship',
                'Dating & Friendship',
                'Friendship First',
              ] as RelationshipIntention[]
            ).map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer ${
                  intention === opt
                    ? 'border-[#B22234] bg-[#B22234]/5'
                    : 'border-[#EAE0D5] dark:border-[#322B27]'
                }`}
              >
                <input
                  type="radio"
                  name="intention"
                  checked={intention === opt}
                  onChange={() => setIntention(opt)}
                />
                <span className="text-sm font-medium">{opt}</span>
              </label>
            ))}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">A weekend I enjoy</label>
              <input
                type="text"
                value={prompt1}
                onChange={(e) => setPrompt1(e.target.value)}
                placeholder="e.g. Morning coffee, a calm bookshop visit, and an evening walk"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">What matters most in a connection</label>
              <input
                type="text"
                value={prompt2}
                onChange={(e) => setPrompt2(e.target.value)}
                placeholder="e.g. Honesty, kindness, and clear communication"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Communication style</label>
              <select
                value={questionnaire.communicationStyle}
                onChange={(e) =>
                  setQuestionnaire({
                    ...questionnaire,
                    communicationStyle: e.target.value as CompatibilityAnswers['communicationStyle'],
                  })
                }
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Daily deep talks">Daily deep talks</option>
                <option value="Balanced check-ins">Balanced check-ins</option>
                <option value="Spontaneous plans">Spontaneous plans</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Weekend pace</label>
              <select
                value={questionnaire.weekendPace}
                onChange={(e) =>
                  setQuestionnaire({
                    ...questionnaire,
                    weekendPace: e.target.value as CompatibilityAnswers['weekendPace'],
                  })
                }
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Long drives & cafés">Long drives & cafés</option>
                <option value="Quiet cozy evening">Quiet cozy evening</option>
                <option value="Cultural events & music">Cultural events & music</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Relationship pace</label>
              <select
                value={questionnaire.relationshipPace}
                onChange={(e) =>
                  setQuestionnaire({
                    ...questionnaire,
                    relationshipPace: e.target.value as CompatibilityAnswers['relationshipPace'],
                  })
                }
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Take it slow & steady">Take it slow & steady</option>
                <option value="Natural chemistry">Natural chemistry</option>
                <option value="Intentional & clear">Intentional & clear</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Core priority</label>
              <select
                value={questionnaire.valuesPriority}
                onChange={(e) =>
                  setQuestionnaire({
                    ...questionnaire,
                    valuesPriority: e.target.value as CompatibilityAnswers['valuesPriority'],
                  })
                }
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Trust & honesty">Trust & honesty</option>
                <option value="Shared humor & warmth">Shared humor & warmth</option>
                <option value="Mutual ambition">Mutual ambition</option>
              </select>
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-3">
            <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">
              Select languages you speak comfortably:
            </p>
            <div className="flex flex-wrap gap-2">
              {['English', 'Hindi', 'Punjabi'].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => toggleItem(languages, setLanguages, l)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border ${
                    languages.includes(l)
                      ? 'bg-[#B22234] text-white border-[#B22234]'
                      : 'border-[#EAE0D5] dark:border-[#322B27]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 9 && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#FEFAF5] dark:bg-[#141110] border border-[#EAE0D5] dark:border-[#322B27]">
              <h2 className="font-display text-xl font-semibold">{displayName}</h2>
              <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
                {user.age} yrs · {locality || city} · {intention}
              </p>
              <p className="mt-2 text-sm">{bio || 'No bio entered yet.'}</p>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={showAge} onChange={(e) => setShowAge(e.target.checked)} />
              <span>Display calculated age on profile</span>
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={discoverable}
                onChange={(e) => setDiscoverable(e.target.checked)}
              />
              <span>Keep my account active in member discovery</span>
            </label>
          </div>
        )}

        {step === 10 && (
          <div className="space-y-4">
            <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">
              Confirm your details are accurate, respectful, and adhere to Cashoopay-Service’s 18+ Community Guidelines.
            </p>
            <label className="flex items-start gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={publishConsent}
                onChange={(e) => setPublishConsent(e.target.checked)}
                className="mt-1"
              />
              <span>
                I confirm my profile details, age (18+), and photos belong to me and comply with community safety standards.
              </span>
            </label>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-[#EAE0D5] dark:border-[#322B27]">
          <button
            type="button"
            disabled={step <= 1 || saving}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-[#EAE0D5] dark:border-[#322B27] disabled:opacity-40"
          >
            Back
          </button>

          {step < 10 ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => saveProgress(step + 1, false)}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] hover:bg-[#961B2B] text-white"
            >
              {saving ? 'Saving...' : 'Save & Continue'}
            </button>
          ) : (
            <button
              type="button"
              disabled={!publishConsent || saving}
              onClick={() => saveProgress(10, true)}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] hover:bg-[#961B2B] text-white disabled:opacity-50"
            >
              {saving ? 'Publishing...' : 'Complete Onboarding'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function MyProfilePage() {
  const { user, logout, notifications } = useApp();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <h1 className="font-display text-2xl font-semibold">Sign in to view your profile</h1>
        <Link
          to="/login"
          className="inline-block mt-4 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {user.photoUrl ? (
            <img
              src={user.photoUrl}
              alt={user.displayName}
              className="w-20 h-20 rounded-xl object-cover border border-[#EAE0D5]"
            />
          ) : (
            <div className="w-20 h-20 rounded-xl bg-[#F7F1E8] dark:bg-[#26211E] flex items-center justify-center font-display text-2xl font-semibold text-[#B22234]">
              {user.displayName.charAt(0)}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-semibold">{user.displayName}</h1>
              {user.verificationStatus === 'VERIFIED' && (
                <CheckCircle2 className="w-5 h-5 text-[#B22234]" />
              )}
            </div>
            <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
              {user.age} yrs · {user.locality || user.city} · {user.membershipTier} Tier
            </p>
            <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
              Verification: {user.verificationStatus} · Email {user.emailVerified ? 'Verified' : 'Unverified'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/profile/edit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27] hover:bg-[#F7F1E8] dark:hover:bg-[#26211E]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27] text-[#B22234]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          to="/onboarding"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <p className="font-display text-lg font-semibold">10-Step Onboarding</p>
          <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            {user.onboardingCompleted ? 'Completed — update questionnaire anytime' : `Resume at Step ${user.onboardingStep}`}
          </p>
        </Link>
        <Link
          to="/verification"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#B22234]" />
            <p className="font-display text-lg font-semibold">18+ Verification</p>
          </div>
          <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            Status: {user.verificationStatus}
          </p>
        </Link>
        <Link
          to="/notifications"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <p className="font-display text-lg font-semibold tabular-nums">
            Notifications ({unreadCount} unread)
          </p>
          <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            Matches, verification updates & alerts
          </p>
        </Link>
        <Link
          to="/likes"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <p className="font-display text-lg font-semibold">Likes & Saved</p>
          <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            Review liked, bookmarked & blocked profiles
          </p>
        </Link>
        <Link
          to="/date-safety"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <p className="font-display text-lg font-semibold">Date Safety Planner</p>
          <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            Trusted contacts & expiring check-in links
          </p>
        </Link>
        <Link
          to="/settings"
          className="p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234]"
        >
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#6B625E]" />
            <p className="font-display text-lg font-semibold">Privacy & Data</p>
          </div>
          <p className="mt-1 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            Export JSON data or delete account
          </p>
        </Link>
      </div>
    </div>
  );
}

export function EditProfilePage() {
  const { user, setUserState, toast } = useApp();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [city, setCity] = useState(user?.city || '');
  const [locality, setLocality] = useState(user?.locality || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [intention, setIntention] = useState<RelationshipIntention>(
    user?.intention || 'Meaningful Relationship'
  );
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <Link to="/login" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
          Sign In
        </Link>
      </div>
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{ user: UserAccount }>('/api/me', {
        method: 'PATCH',
        body: JSON.stringify({ displayName, city, locality, bio, intention }),
      });
      setUserState(res.user);
      toast('Profile updated.', 'success');
      navigate('/profile/me');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <form
        onSubmit={handleSave}
        className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl space-y-4"
      >
        <h1 className="font-display text-2xl font-semibold">Edit Profile</h1>
        <div>
          <label className="block text-sm font-medium mb-1">Display Name</label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Locality</label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Intention</label>
          <select
            value={intention}
            onChange={(e) => setIntention(e.target.value as RelationshipIntention)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          >
            <option value="Long-term Relationship">Long-term Relationship</option>
            <option value="Meaningful Relationship">Meaningful Relationship</option>
            <option value="Dating & Friendship">Dating & Friendship</option>
            <option value="Friendship First">Friendship First</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Bio</label>
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          />
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link to="/profile/me" className="px-4 py-2 text-sm rounded-lg border border-[#EAE0D5]">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function VerificationPage() {
  const { user, setUserState, toast } = useApp();
  const [requests, setRequests] = useState<VerificationRequestRecord[]>([]);
  const [documentType, setDocumentType] =
    useState<VerificationRequestRecord['documentType']>('Aadhaar (Masked)');
  const [note, setNote] = useState('');
  const [selfieSubmitted, setSelfieSubmitted] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    if (!user) return;
    const res = await apiFetch<{ requests: VerificationRequestRecord[] }>('/api/verification/my');
    setRequests(res.requests);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, [user?.id]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <Link to="/login" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
          Sign In for Verification
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: UserAccount }>('/api/verification/request', {
        method: 'POST',
        body: JSON.stringify({ documentType, note, selfieSubmitted }),
      });
      setUserState(res.user);
      setNote('');
      toast('Verification request submitted for moderation review.', 'success');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Submission failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
        <h1 className="font-display text-2xl font-semibold">18+ Identity & Selfie Verification</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Current status: <span className="font-semibold text-[#242424] dark:text-white">{user.verificationStatus}</span>.
          Submit a masked ID confirmation for moderation review. Never upload unmasked sensitive financial details.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Verification Document</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value as typeof documentType)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            >
              <option value="Aadhaar (Masked)">Aadhaar (Masked Last 4 Digits Only)</option>
              <option value="Passport">Passport</option>
              <option value="Driving Licence">Driving Licence</option>
              <option value="Selfie Liveness">Selfie Liveness Match</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirmation Note</label>
            <textarea
              required
              minLength={4}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Confirm full legal name matches your 18+ DOB record..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={selfieSubmitted}
              onChange={(e) => setSelfieSubmitted(e.target.checked)}
            />
            <span>I confirm my live selfie matches my profile photo.</span>
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
          >
            {submitting ? 'Submitting...' : 'Submit Verification Request'}
          </button>
        </form>
      </div>

      {requests.length > 0 && (
        <div className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
          <h2 className="font-display text-lg font-semibold mb-3">Submission History</h2>
          <div className="space-y-3 text-sm">
            {requests.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-lg bg-[#FEFAF5] dark:bg-[#141110] border border-[#EAE0D5] dark:border-[#322B27] flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-medium">{r.documentType}</p>
                  <p className="text-xs text-[#6B625E]">{r.note}</p>
                </div>
                <span className="text-xs font-semibold">{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
