import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Heart, MessageCircle, ShieldCheck, User, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { PLATFORM_CONTACT } from '../shared/pdfProfiles.ts';
import type { LanguageCode } from '../shared/types.ts';

const NOINDEX_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/verify-phone',
  '/profile/',
  '/chat',
  '/likes',
  '/matches',
  '/onboarding',
  '/settings',
  '/admin',
  '/notifications',
  '/date-safety',
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, lang, setLang, t, darkMode, toggleDarkMode } = useApp();
  const location = useLocation();

  useEffect(() => {
    const isPrivate = NOINDEX_PREFIXES.some((p) => location.pathname.startsWith(p));
    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = isPrivate ? 'noindex, nofollow' : 'index, follow';
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FEFAF5] text-[#242424] dark:bg-[#141110] dark:text-[#F5EFEA] pb-16 md:pb-0">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5]/95 dark:bg-[#141110]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-display text-2xl font-bold tracking-tight text-[#B22234] dark:text-[#E14E5F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B22234]"
          >
            {t.brand}
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6B625E] dark:text-[#B6AAA3]"
          >
            <Link
              to="/discover"
              className="hover:text-[#242424] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navDiscover}
            </Link>
            <Link
              to="/matches"
              className="hover:text-[#242424] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navMatches}
            </Link>
            <Link
              to="/events"
              className="hover:text-[#242424] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navEvents}
            </Link>
            <Link
              to="/safety-center"
              className="hover:text-[#242424] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navSafety}
            </Link>
            <Link
              to="/membership"
              className="hover:text-[#242424] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navMembership}
            </Link>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <Link
                to="/profile/me"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#B22234] hover:bg-[#961B2B] dark:bg-[#D63A4C] dark:hover:bg-[#E14E5F] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {t.myProfile}
              </Link>
            ) : (
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#B22234] hover:bg-[#961B2B] dark:bg-[#D63A4C] dark:hover:bg-[#E14E5F] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {t.joinNow}
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#EAE0D5] dark:border-[#322B27] bg-white dark:bg-[#1D1917] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div>
              <p className="font-display text-xl font-bold text-[#B22234] dark:text-[#E14E5F]">
                Cashoopay-Service
              </p>
              <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
                {t.tagline}
              </p>
              <p className="mt-3 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
                18+ Adult Relationship Platform · India
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {(['en', 'hi', 'pa'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                      lang === code
                        ? 'bg-[#242424] text-white border-[#242424] dark:bg-white dark:text-[#141110] dark:border-white'
                        : 'border-[#EAE0D5] dark:border-[#322B27] text-[#6B625E] dark:text-[#B6AAA3] hover:text-[#242424]'
                    }`}
                  >
                    {code === 'en' ? 'English' : code === 'hi' ? 'हिन्दी' : 'ਪੰਜਾਬੀ'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  aria-label="Toggle dark mode"
                  className="p-1.5 rounded-md border border-[#EAE0D5] dark:border-[#322B27] text-[#6B625E] dark:text-[#B6AAA3] hover:text-[#242424] dark:hover:text-white"
                >
                  {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#242424] dark:text-[#F5EFEA] mb-3 font-sans">
                Platform
              </h3>
              <ul className="space-y-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
                <li><Link to="/discover" className="hover:underline">Discover Profiles</Link></li>
                <li><Link to="/stories" className="hover:underline">24h Stories</Link></li>
                <li><Link to="/events" className="hover:underline">Community Events</Link></li>
                <li><Link to="/cities" className="hover:underline">Zirakpur & Tricity</Link></li>
                <li><Link to="/blog" className="hover:underline">Relationship Journal</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#242424] dark:text-[#F5EFEA] mb-3 font-sans">
                Account & Safety
              </h3>
              <ul className="space-y-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
                <li><Link to="/login" className="hover:underline">Member Sign In</Link></li>
                <li><Link to="/likes" className="hover:underline">Likes & Saved</Link></li>
                <li><Link to="/chats" className="hover:underline">Private Chats</Link></li>
                <li><Link to="/date-safety" className="hover:underline">Date Safety Planner</Link></li>
                <li><Link to="/verification" className="hover:underline">18+ Verification</Link></li>
                <li><Link to="/settings" className="hover:underline">Privacy & Data Settings</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#242424] dark:text-[#F5EFEA] mb-3 font-sans">
                Direct Connect & Trust
              </h3>
              <ul className="space-y-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
                <li>
                  <a
                    href={PLATFORM_CONTACT.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline font-medium text-[#B22234] dark:text-[#E14E5F]"
                  >
                    Telegram Channel
                  </a>
                </li>
                <li>
                  <a
                    href={PLATFORM_CONTACT.telUrl}
                    className="hover:underline font-medium text-[#242424] dark:text-[#F5EFEA] tabular-nums"
                  >
                    Call: {PLATFORM_CONTACT.phoneNumber}
                  </a>
                </li>
                <li><Link to="/about" className="hover:underline">About Cashoopay-Service</Link></li>
                <li><Link to="/how-it-works" className="hover:underline">How It Works</Link></li>
                <li><Link to="/safety" className="hover:underline">Safety Standards</Link></li>
                <li><Link to="/faq" className="hover:underline">Help & FAQ</Link></li>
                <li><Link to="/contact" className="hover:underline">Contact & Grievance</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#EAE0D5] dark:border-[#322B27] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            <p>© 2026 Cashoopay-Service. 18+ Consenting Adults Only.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
              <Link to="/terms" className="hover:underline">Terms of Service</Link>
              <Link to="/community-guidelines" className="hover:underline">Community Guidelines</Link>
              <Link to="/cookies" className="hover:underline">Cookies</Link>
              <Link to="/admin" className="hover:underline">Moderation & Admin</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (< 15% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white dark:bg-[#1D1917] border-t border-[#EAE0D5] dark:border-[#322B27] flex items-center justify-around px-2"
      >
        <Link to="/discover" className="flex flex-col items-center gap-0.5 text-[11px] text-[#6B625E] dark:text-[#B6AAA3] py-1 px-2">
          <Compass className="w-4 h-4" />
          <span>{t.navDiscover}</span>
        </Link>
        <Link to="/likes" className="flex flex-col items-center gap-0.5 text-[11px] text-[#6B625E] dark:text-[#B6AAA3] py-1 px-2">
          <Heart className="w-4 h-4" />
          <span>Likes</span>
        </Link>
        <Link to="/chats" className="flex flex-col items-center gap-0.5 text-[11px] text-[#6B625E] dark:text-[#B6AAA3] py-1 px-2">
          <MessageCircle className="w-4 h-4" />
          <span>Chats</span>
        </Link>
        <Link to="/safety-center" className="flex flex-col items-center gap-0.5 text-[11px] text-[#6B625E] dark:text-[#B6AAA3] py-1 px-2">
          <ShieldCheck className="w-4 h-4" />
          <span>{t.navSafety}</span>
        </Link>
        <Link to={user ? '/profile/me' : '/login'} className="flex flex-col items-center gap-0.5 text-[11px] text-[#6B625E] dark:text-[#B6AAA3] py-1 px-2">
          <User className="w-4 h-4" />
          <span>{user ? 'Me' : 'Sign In'}</span>
        </Link>
      </nav>
    </div>
  );
}
