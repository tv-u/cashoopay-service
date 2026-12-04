import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { DiscoverPage } from './pages/DiscoverPage.tsx';
import { ProfileDetailPage } from './pages/ProfileDetailPage.tsx';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  VerifyContactPage,
} from './pages/AuthPages.tsx';
import {
  EditProfilePage,
  MyProfilePage,
  OnboardingPage,
  VerificationPage,
} from './pages/OnboardingAndProfilePages.tsx';
import { ChatPage, LikesPage, MatchesPage } from './pages/ConnectionsPages.tsx';
import {
  DateSafetyPage,
  DateSafetyShareView,
  EventsPage,
  MembershipPage,
  NotificationsPage,
  SafetyCenterPage,
  SettingsPage,
  StoriesPage,
} from './pages/CommunityAndSafetyPages.tsx';
import { AdminDashboardPage, PublicInfoPage } from './pages/PublicAndAdminPages.tsx';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppProvider>
        <Layout>
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<PublicInfoPage page="about" />} />
            <Route path="/how-it-works" element={<PublicInfoPage page="how-it-works" />} />
            <Route path="/safety" element={<PublicInfoPage page="safety" />} />
            <Route path="/community-guidelines" element={<PublicInfoPage page="community-guidelines" />} />
            <Route path="/privacy" element={<PublicInfoPage page="privacy" />} />
            <Route path="/terms" element={<PublicInfoPage page="terms" />} />
            <Route path="/cookies" element={<PublicInfoPage page="cookies" />} />
            <Route path="/contact" element={<PublicInfoPage page="contact" />} />
            <Route path="/help" element={<PublicInfoPage page="help" />} />
            <Route path="/faq" element={<PublicInfoPage page="faq" />} />
            <Route path="/blog" element={<PublicInfoPage page="blog" />} />
            <Route path="/blog/:slug" element={<PublicInfoPage page="blog" />} />
            <Route path="/cities" element={<PublicInfoPage page="cities" />} />
            <Route path="/cities/:slug" element={<PublicInfoPage page="cities" />} />

            {/* Authentication */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ForgotPasswordPage />} />
            <Route path="/verify-email" element={<VerifyContactPage mode="email" />} />
            <Route path="/verify-phone" element={<VerifyContactPage mode="phone" />} />

            {/* Member & Discovery */}
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/likes" element={<LikesPage />} />
            <Route path="/matches" element={<MatchesPage />} />
            <Route path="/chats" element={<ChatPage />} />
            <Route path="/chat/:matchId" element={<ChatPage />} />
            <Route path="/profile/me" element={<MyProfilePage />} />
            <Route path="/profile/edit" element={<EditProfilePage />} />
            <Route path="/profile/:username" element={<ProfileDetailPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/verification" element={<VerificationPage />} />
            <Route path="/stories" element={<StoriesPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:slug" element={<EventsPage />} />
            <Route path="/membership" element={<MembershipPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/safety-center" element={<SafetyCenterPage />} />
            <Route path="/date-safety" element={<DateSafetyPage />} />
            <Route path="/date-safety/share/:token" element={<DateSafetyShareView />} />
            <Route path="/settings/*" element={<SettingsPage />} />

            {/* Admin */}
            <Route path="/admin/*" element={<AdminDashboardPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AppProvider>
    </BrowserRouter>
  );
}
