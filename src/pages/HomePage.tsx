import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronDown, Phone, ShieldCheck } from 'lucide-react';
import { TelegramIcon } from '../components/TelegramIcon.tsx';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { ProfileCard, type EnrichedProfile } from '../components/ProfileCard.tsx';
import { BLOG_POSTS, CITIES_DATA, FAQ_ITEMS } from '../shared/content.ts';
import { PDF_PROFILES, PLATFORM_CONTACT } from '../shared/pdfProfiles.ts';
import type { LanguageCode } from '../shared/types.ts';

export function HomePage() {
  const { user, t, lang, setLang, toast } = useApp();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<EnrichedProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [localityFilter, setLocalityFilter] = useState<string>('all');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [ageBannerAck, setAgeBannerAck] = useState(false);

  async function loadProfiles() {
    try {
      const res = await apiFetch<{ profiles: EnrichedProfile[] }>('/api/profiles');
      setProfiles(Array.isArray(res.profiles) && res.profiles.length > 0 ? res.profiles : PDF_PROFILES);
    } catch {
      setProfiles(PDF_PROFILES);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfiles();
  }, [user?.id]);

  async function handleLike(profile: EnrichedProfile) {
    if (!user) {
      toast('Sign in or create a free 18+ account to send likes and start private chats.', 'info');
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
      if (res.newlyMatched) {
        toast(`Mutual match with ${profile.displayName}. Private chat is now unlocked.`, 'success');
      } else {
        toast(`Liked ${profile.displayName}.`, 'success');
      }
      loadProfiles();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not send like', 'error');
    }
  }

  async function handleSave(profile: EnrichedProfile) {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const res = await apiFetch<{ saved: boolean }>('/api/discover/save', {
        method: 'POST',
        body: JSON.stringify({ profileId: profile.id }),
      });
      toast(res.saved ? `Saved ${profile.displayName}.` : `Removed from saved.`, 'info');
      loadProfiles();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not update saved list', 'error');
    }
  }

  const filteredProfiles =
    localityFilter === 'all'
      ? profiles
      : profiles.filter((p) => p.locality.toLowerCase().includes(localityFilter.toLowerCase()));

  const heroPreview = profiles.slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 md:pt-14 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <p className="text-xs font-medium text-[#6B625E] dark:text-[#B6AAA3]">
                  Zirakpur & Tricity · 18+ Verified Community · English / हिन्दी / ਪੰਜਾਬੀ
                </p>
                <div className="flex items-center gap-1 p-1 bg-[#F7F1E8] dark:bg-[#26211E] rounded-lg">
                  {(['en', 'hi', 'pa'] as LanguageCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        lang === code
                          ? 'bg-white dark:bg-[#1D1917] text-[#242424] dark:text-white shadow-sm'
                          : 'text-[#6B625E] dark:text-[#B6AAA3] hover:text-[#242424]'
                      }`}
                    >
                      {code === 'en' ? 'EN' : code === 'hi' ? 'हिन्दी' : 'ਪੰਜਾਬੀ'}
                    </button>
                  ))}
                </div>
              </div>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-semibold leading-[1.1] tracking-tight text-[#242424] dark:text-[#F5EFEA] headline-balance">
                {t.heroTitle}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#6B625E] dark:text-[#B6AAA3] max-w-2xl leading-relaxed">
                {t.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/discover"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#B22234] hover:bg-[#961B2B] dark:bg-[#D63A4C] dark:hover:bg-[#E14E5F] rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {!user && (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#242424] dark:text-[#F5EFEA] bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] hover:bg-[#F7F1E8] dark:hover:bg-[#26211E] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>{t.heroSecondaryCta}</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Direct Connection Bar */}
            <div className="pt-6 border-t border-[#EAE0D5] dark:border-[#322B27] flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">
                <span className="font-semibold text-[#242424] dark:text-[#F5EFEA] tabular-nums">
                  {profiles.length}
                </span>{' '}
                {t.allProfilesCountLabel}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={PLATFORM_CONTACT.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0088CC] hover:bg-[#0077B3] text-white whitespace-nowrap"
                >
                  <TelegramIcon className="w-4 h-4" />
                  <span>Telegram Channel</span>
                </a>
                <a
                  href={PLATFORM_CONTACT.telUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-white dark:bg-[#1D1917] text-[#242424] dark:text-[#F5EFEA] hover:border-[#B22234] tabular-nums whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-[#B22234]" />
                  <span>{PLATFORM_CONTACT.phoneNumber}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Editorial Mosaic of Real PDF Profiles */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 h-full">
            {heroPreview.map((p) => (
              <Link
                key={p.id}
                to={`/profile/${p.username}`}
                className="relative rounded-xl overflow-hidden aspect-[3/4] bg-[#F7F1E8] dark:bg-[#26211E] border border-[#EAE0D5] dark:border-[#322B27] group"
              >
                <img
                  src={p.photoUrl}
                  alt={p.displayName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 text-white">
                  <p className="font-display text-sm font-semibold truncate">{p.displayName}</p>
                  <p className="text-[11px] text-white/85 truncate tabular-nums">
                    {p.age !== null ? `${p.age} yrs` : '18+ Verified'} · {p.locality}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Full 14 PDF Profiles Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#EAE0D5] dark:border-[#322B27]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242424] dark:text-[#F5EFEA]">
              {t.featuredHeading}
            </h2>
            <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3] max-w-2xl">
              {t.featuredSubheading}
            </p>
          </div>

          {/* Interactive Locality Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F7F1E8] dark:bg-[#26211E] rounded-lg">
            {[
              { key: 'all', label: 'All (14)' },
              { key: 'VIP Road', label: 'VIP Road' },
              { key: 'Baltana', label: 'Baltana' },
              { key: 'Peer Muchalla', label: 'Peer Muchalla' },
              { key: 'Ambala Highway', label: 'Ambala Hwy' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setLocalityFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  localityFilter === tab.key
                    ? 'bg-white dark:bg-[#1D1917] text-[#242424] dark:text-white shadow-sm'
                    : 'text-[#6B625E] dark:text-[#B6AAA3] hover:text-[#242424]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-96 rounded-xl bg-[#F7F1E8] dark:bg-[#26211E] border border-[#EAE0D5] dark:border-[#322B27]"
              />
            ))}
          </div>
        ) : filteredProfiles.length === 0 ? (
          <div className="p-10 text-center bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
            <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3]">
              No profiles match this locality filter.
            </p>
            <button
              type="button"
              onClick={() => setLocalityFilter('all')}
              className="mt-3 px-4 py-2 text-xs font-semibold rounded-lg bg-[#B22234] text-white"
            >
              Show All Profiles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProfiles.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                onLike={handleLike}
                onSave={handleSave}
              />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#EAE0D5] dark:border-[#322B27]">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242424] dark:text-[#F5EFEA] mb-8">
          {t.howItWorksTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { title: t.step1Title, desc: t.step1Desc },
            { title: t.step2Title, desc: t.step2Desc },
            { title: t.step3Title, desc: t.step3Desc },
            { title: t.step4Title, desc: t.step4Desc },
          ].map((step) => (
            <div
              key={step.title}
              className="p-6 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl"
            >
              <h3 className="font-display text-lg font-semibold text-[#B22234] dark:text-[#E14E5F]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3] leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & Free Safety */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#EAE0D5] dark:border-[#322B27]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl p-8">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#B22234] dark:text-[#E14E5F] mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>18+ Consent & Safety Standard</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242424] dark:text-[#F5EFEA]">
              {t.trustHeading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6B625E] dark:text-[#B6AAA3] leading-relaxed">
              {t.trustSubheading}
            </p>
            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#242424] dark:text-[#F5EFEA]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B22234] shrink-0" />
                <span>Server-side 18+ age verification on registration</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B22234] shrink-0" />
                <span>Mutual-match requirement for private chat</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B22234] shrink-0" />
                <span>Expiring Date Safety check-in links for trusted contacts</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B22234] shrink-0" />
                <span>One-click data export & account deletion (DPDP aligned)</span>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to="/safety-center"
              className="px-5 py-3 text-center text-sm font-semibold rounded-lg bg-[#242424] hover:bg-black dark:bg-white dark:text-[#141110] text-white transition-colors"
            >
              Open Safety Center
            </Link>
            <Link
              to="/date-safety"
              className="px-5 py-3 text-center text-sm font-semibold rounded-lg border border-[#EAE0D5] dark:border-[#322B27] hover:bg-[#F7F1E8] dark:hover:bg-[#26211E] transition-colors"
            >
              Date Safety Planner
            </Link>
          </div>
        </div>
      </section>

      {/* Cities & Journal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-t border-[#EAE0D5] dark:border-[#322B27]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display text-2xl font-semibold mb-6">{t.citiesHeading}</h2>
            <div className="space-y-4">
              {CITIES_DATA.map((city) => (
                <Link
                  key={city.slug}
                  to={`/cities/${city.slug}`}
                  className="block p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234] transition-colors"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold">{city.name}</h3>
                    <span className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">{city.state}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#6B625E] dark:text-[#B6AAA3]">{city.description}</p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-semibold mb-6">Relationship & Safety Journal</h2>
            <div className="space-y-4">
              {BLOG_POSTS.map((post) => (
                <Link
                  key={post.slug}
                  to={`/blog/${post.slug}`}
                  className="block p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl hover:border-[#B22234] transition-colors"
                >
                  <p className="text-xs text-[#6B625E] dark:text-[#B6AAA3]">
                    {post.category} · {post.publishedAt} · {post.readTime}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold">{post.title}</h3>
                  <p className="mt-1.5 text-sm text-[#6B625E] dark:text-[#B6AAA3]">{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14 border-t border-[#EAE0D5] dark:border-[#322B27]">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-center mb-8">
          {t.faqHeading}
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#6B625E] dark:text-[#B6AAA3] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Inline 18+ Confirmation & Cookie Bar (Not an arrival modal) */}
      {!ageBannerAck && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
          <div className="p-4 bg-[#F7F1E8] dark:bg-[#26211E] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            <p>
              {t.ageNotice} Essential session cookies keep sign-in secure; view{' '}
              <Link to="/privacy" className="underline text-[#242424] dark:text-[#F5EFEA]">
                Privacy Policy
              </Link>{' '}
              or{' '}
              <Link to="/cookies" className="underline text-[#242424] dark:text-[#F5EFEA]">
                Cookie Notice
              </Link>
              .
            </p>
            <button
              type="button"
              onClick={() => setAgeBannerAck(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#242424] dark:bg-white text-white dark:text-[#141110] whitespace-nowrap shrink-0"
            >
              {t.confirm18Btn}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
