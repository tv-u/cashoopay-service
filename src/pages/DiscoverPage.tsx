import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { ProfileCard, type EnrichedProfile } from '../components/ProfileCard.tsx';

export function DiscoverPage() {
  const { user, t, toast } = useApp();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<EnrichedProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [city, setCity] = useState('all');
  const [language, setLanguage] = useState('all');
  const [intention, setIntention] = useState('all');
  const [minAge, setMinAge] = useState('18');
  const [maxAge, setMaxAge] = useState('45');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  async function fetchProfiles() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (city !== 'all') params.set('city', city);
      if (language !== 'all') params.set('language', language);
      if (intention !== 'all') params.set('intention', intention);
      if (minAge) params.set('minAge', minAge);
      if (maxAge) params.set('maxAge', maxAge);
      if (verifiedOnly) params.set('verifiedOnly', 'true');

      const res = await apiFetch<{ profiles: EnrichedProfile[] }>(`/api/profiles?${params.toString()}`);
      setProfiles(res.profiles);
    } catch {
      toast('Could not load profiles.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(fetchProfiles, 180);
    return () => clearTimeout(timer);
  }, [search, city, language, intention, minAge, maxAge, verifiedOnly, user?.id]);

  async function handleLike(profile: EnrichedProfile) {
    if (!user) {
      toast('Sign in to like profiles and unlock mutual-match chat.', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await apiFetch<{ newlyMatched: boolean }>('/api/discover/like', {
        method: 'POST',
        body: JSON.stringify({ profileId: profile.id }),
      });
      toast(
        res.newlyMatched
          ? `It is a match with ${profile.displayName}. Open Matches to chat.`
          : `Liked ${profile.displayName}.`,
        'success'
      );
      fetchProfiles();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to send like', 'error');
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
      fetchProfiles();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save', 'error');
    }
  }

  function resetFilters() {
    setSearch('');
    setCity('all');
    setLanguage('all');
    setIntention('all');
    setMinAge('18');
    setMaxAge('45');
    setVerifiedOnly(false);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">{t.navDiscover}</h1>
          <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Filter all verified Zirakpur profiles by locality, age range, languages, and relationship intention.
          </p>
        </div>
        <p className="text-sm text-[#6B625E] dark:text-[#B6AAA3] tabular-nums">
          Showing <span className="font-semibold text-[#242424] dark:text-white">{profiles.length}</span> profiles
        </p>
      </div>

      {/* Filter Bar */}
      <div className="p-4 sm:p-5 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#6B625E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>

          <select
            aria-label="Filter by locality"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          >
            <option value="all">{t.filterAllCities}</option>
            <option value="VIP Road">VIP Road</option>
            <option value="Baltana">Baltana</option>
            <option value="Peer Muchalla">Peer Muchalla</option>
            <option value="Ambala Highway">Ambala Highway</option>
            <option value="Zirakpur">Zirakpur</option>
          </select>

          <select
            aria-label="Filter by language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          >
            <option value="all">{t.filterAllLanguages}</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Punjabi">Punjabi</option>
          </select>

          <select
            aria-label="Filter by relationship intention"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          >
            <option value="all">{t.filterAllIntentions}</option>
            <option value="Long-term Relationship">Long-term Relationship</option>
            <option value="Meaningful Relationship">Meaningful Relationship</option>
            <option value="Dating & Friendship">Dating & Friendship</option>
          </select>

          <div className="md:col-span-2 flex items-center gap-2">
            <input
              type="number"
              min={18}
              max={70}
              aria-label="Minimum age"
              value={minAge}
              onChange={(e) => setMinAge(e.target.value)}
              className="w-1/2 px-2.5 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110] tabular-nums"
            />
            <span className="text-xs text-[#6B625E]">to</span>
            <input
              type="number"
              min={18}
              max={80}
              aria-label="Maximum age"
              value={maxAge}
              onChange={(e) => setMaxAge(e.target.value)}
              className="w-1/2 px-2.5 py-2 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110] tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EAE0D5] dark:border-[#322B27]">
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="rounded border-[#EAE0D5]"
            />
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#B22234]" />
            <span>18+ Verified profiles only</span>
          </label>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[#6B625E] hover:text-[#B22234] underline"
          >
            Reset filters
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-96 rounded-xl bg-[#F7F1E8] dark:bg-[#26211E] border border-[#EAE0D5] dark:border-[#322B27]"
            />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
          <h2 className="font-display text-xl font-semibold">No matching profiles found</h2>
          <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
            Adjust your locality, age range, or language filters to view all 14 profiles.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              onLike={handleLike}
              onSave={handleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}
