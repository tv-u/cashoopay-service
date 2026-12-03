import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import { apiFetch } from '../lib/api.ts';
import type { UserAccount } from '../shared/types.ts';

export function LoginPage() {
  const { setUserState, toast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: UserAccount; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setUserState(res.user, res.token);
      toast(`Welcome back, ${res.user.displayName}.`, 'success');
      navigate(res.user.onboardingCompleted ? '/discover' : '/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
        <h1 className="font-display text-3xl font-semibold">Member Sign In</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Sign in to manage likes, mutual matches, private chat, and Date Safety plans.
        </p>

        {error && (
          <div role="alert" className="mt-4 p-3 text-xs font-medium rounded-lg bg-[#B22234]/10 text-[#B22234] border border-[#B22234]/30">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] hover:bg-[#961B2B] text-white disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#EAE0D5] dark:border-[#322B27] flex items-center justify-between text-xs text-[#6B625E] dark:text-[#B6AAA3]">
          <Link to="/forgot-password" className="hover:underline">
            Forgot password?
          </Link>
          <Link to="/register" className="font-semibold text-[#B22234] hover:underline">
            Create 18+ account
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { setUserState, toast } = useApp();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Man');
  const [lookingFor, setLookingFor] = useState('Women');
  const [city, setCity] = useState('Zirakpur');
  const [age18Confirmed, setAge18Confirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ user: UserAccount; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          displayName,
          email,
          password,
          dob,
          gender,
          lookingFor,
          city,
          age18Confirmed,
          termsAccepted,
        }),
      });
      setUserState(res.user, res.token);
      toast('Account created! Complete your 10-step onboarding profile.', 'success');
      navigate('/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
        <h1 className="font-display text-3xl font-semibold">Create Your 18+ Account</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Strictly for consenting adults aged 18 and older. Underage registrations are rejected automatically.
        </p>

        {error && (
          <div role="alert" className="mt-4 p-3 text-xs font-medium rounded-lg bg-[#B22234]/10 text-[#B22234] border border-[#B22234]/30">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Display Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date of Birth (18+)</label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password (min 8 characters)</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">I am</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Man">Man</option>
                <option value="Woman">Woman</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Looking for</label>
              <select
                value={lookingFor}
                onChange={(e) => setLookingFor(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              >
                <option value="Women">Women</option>
                <option value="Men">Men</option>
                <option value="Everyone">Everyone</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 text-xs text-[#6B625E] dark:text-[#B6AAA3]">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={age18Confirmed}
                onChange={(e) => setAge18Confirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>I confirm that I am at least 18 years old. (Your full DOB stays private.)</span>
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I accept the{' '}
                <Link to="/terms" className="underline text-[#242424] dark:text-white">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="underline text-[#242424] dark:text-white">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 text-sm font-semibold rounded-lg bg-[#B22234] hover:bg-[#961B2B] text-white disabled:opacity-50"
          >
            {submitting ? 'Creating Account...' : 'Create 18+ Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#6B625E] dark:text-[#B6AAA3]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#B22234] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setResult(res.message);
    } catch (err) {
      setResult(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
        <h1 className="font-display text-2xl font-semibold">Reset Password</h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Enter your registered email address to request password recovery.
        </p>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
          >
            {submitting ? 'Checking...' : 'Request Reset'}
          </button>
        </form>
        {result && (
          <p className="mt-4 p-3 text-xs rounded-lg bg-[#F7F1E8] dark:bg-[#26211E] text-[#242424] dark:text-[#F5EFEA]">
            {result}
          </p>
        )}
      </div>
    </div>
  );
}

export function VerifyContactPage({ mode }: { mode: 'email' | 'phone' }) {
  const { user, setUserState, toast } = useApp();
  const navigate = useNavigate();
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center">
        <p className="text-sm text-[#6B625E] mb-4">Sign in to verify your contact details.</p>
        <Link to="/login" className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white">
          Sign In
        </Link>
      </div>
    );
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res =
        mode === 'email'
          ? await apiFetch<{ user: UserAccount }>('/api/auth/verify-email', { method: 'POST' })
          : await apiFetch<{ user: UserAccount }>('/api/auth/verify-phone', {
              method: 'POST',
              body: JSON.stringify({ phoneNumber: phone }),
            });
      setUserState(res.user);
      toast(`${mode === 'email' ? 'Email' : 'Phone'} verification status updated.`, 'success');
      navigate('/profile/me');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Verification failed', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="p-6 sm:p-8 bg-white dark:bg-[#1D1917] border border-[#EAE0D5] dark:border-[#322B27] rounded-xl">
        <h1 className="font-display text-2xl font-semibold">
          {mode === 'email' ? 'Verify Email Address' : 'Verify Private Phone'}
        </h1>
        <p className="mt-2 text-sm text-[#6B625E] dark:text-[#B6AAA3]">
          Your email and phone number remain strictly private and are never published on your profile.
        </p>
        <form onSubmit={handleConfirm} className="mt-5 space-y-4">
          {mode === 'phone' ? (
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#EAE0D5] dark:border-[#322B27] bg-[#FEFAF5] dark:bg-[#141110]"
            />
          ) : (
            <p className="text-sm font-medium">{user.email}</p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 text-sm font-semibold rounded-lg bg-[#B22234] text-white"
          >
            {saving ? 'Confirming...' : mode === 'email' ? 'Confirm Email Ownership' : 'Save & Confirm Phone'}
          </button>
        </form>
      </div>
    </div>
  );
}
