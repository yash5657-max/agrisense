import { useState } from 'react';
import {
  Sprout,
  Mail,
  Phone,
  Lock,
  User,
  ArrowRight,
  CloudSun,
  IndianRupee,
  Languages,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Props {
  onLogin: (username: string) => void;
}

export function AuthPage({ onLogin }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [method, setMethod] = useState<'email' | 'phone'>('email');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const displayName = name.trim() || email.split('@')[0];
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: displayName },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        onLogin(data.user?.user_metadata?.full_name || data.user?.email || displayName);
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }
        onLogin(
          data.user?.user_metadata?.full_name ||
            data.user?.email ||
            email.split('@')[0]
        );
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleSendOtp() {
    setError('');
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setOtpSent(true);
  }

  function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!otpSent) {
      handleSendOtp();
      return;
    }
    if (otp.trim().length < 4) {
      setError('Enter the demo OTP (e.g., 1234).');
      return;
    }
    onLogin(`Farmer (+91 ${phone.slice(-4)})`);
  }

  async function handleGoogleAuth() {
    setError('');
    setLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setLoading(false);
      }
    } catch {
      setError('Could not start Google sign-in. Please try again.');
      setLoading(false);
    }
  }
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 md:p-8 relative overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 12% 18%, #d1fae5 0%, transparent 40%), radial-gradient(circle at 88% 82%, #fef3c7 0%, transparent 38%), #f6f8f5',
      }}
    >
      {/* Subtle decorative rings */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-40 blur-3xl"
        style={{ background: '#10b981' }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full opacity-35 blur-3xl"
        style={{ background: '#f59e0b' }}
      />

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-white/80 bg-white/95 backdrop-blur-xl">
        {/* Left Side: Hero Showcase */}
        <div
          className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-between relative overflow-hidden"
          style={{
            background:
              'linear-gradient(140deg, #022c22 0%, #064e3b 45%, #047857 82%, #059669 100%)',
            color: '#ffffff',
          }}
        >
          {/* Inner subtle glow */}
          <div
            className="pointer-events-none absolute top-0 right-0 h-72 w-72 rounded-full blur-3xl opacity-25"
            style={{ background: '#34d399' }}
          />
          <div
            className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full blur-3xl opacity-20"
            style={{ background: '#fbbf24' }}
          />

          <div className="relative z-10">
            {/* Brand Pill */}
            <div className="flex items-center justify-between gap-4 mb-10">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg"
                  style={{
                    background: 'linear-gradient(135deg, #34d399, #059669)',
                  }}
                >
                  <Sprout className="h-6 w-6 text-white" />
                </span>
                <div>
                  <h1 className="text-xl font-bold tracking-tight" style={{ color: '#ffffff' }}>
                    AgriSense
                  </h1>
                  <p className="text-xs" style={{ color: '#a7f3d0' }}>
                    Smart Crop Recommendation System
                  </p>
                </div>
              </div>

              <span
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border border-white/20"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#d1fae5' }}
              >
                <ShieldCheck className="h-3.5 w-3.5" /> 99.55% RF Accuracy
              </span>
            </div>

            {/* Hero Headline */}
            <h2
              className="text-3xl md:text-5xl font-bold leading-[1.12] tracking-tight mb-4"
              style={{ color: '#ffffff' }}
            >
              Grow smarter with{' '}
              <span style={{ color: '#6ee7b7' }}>soil &amp; weather</span> intelligence.
            </h2>
            <p className="text-sm md:text-base max-w-xl mb-8 leading-relaxed" style={{ color: '#d1fae5' }}>
              An ML-powered Agriculture Decision Support System covering 22 standard Indian crops
              with Random Forest predictions, live Open-Meteo weather support, APMC market value
              estimates, and English, मराठी &amp; हिंदी localization.
            </p>

            {/* Sample Live Preview Card */}
            <div
              className="rounded-2xl p-4 mb-6 border border-white/20 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{ background: 'rgba(255,255,255,0.10)' }}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="h-12 w-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                  style={{ background: 'rgba(255,255,255,0.16)' }}
                >
                  🌾
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: '#6ee7b7' }}>
                    Sample Recommendation
                  </p>
                  <p className="text-lg font-bold" style={{ color: '#ffffff' }}>
                    Rice <span className="text-xs font-normal" style={{ color: '#d1fae5' }}>· Best Soil Match</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div>
                  <p className="text-[11px]" style={{ color: '#a7f3d0' }}>Est. Value / Acre</p>
                  <p className="text-base font-bold flex items-center gap-1" style={{ color: '#ffffff' }}>
                    <TrendingUp className="h-4 w-4 text-emerald-300" /> ₹50,600
                  </p>
                </div>
                <div className="h-8 w-px bg-white/20 hidden sm:block" />
                <div>
                  <p className="text-[11px]" style={{ color: '#a7f3d0' }}>Avg Yield</p>
                  <p className="text-base font-bold" style={{ color: '#ffffff' }}>22 q/ac</p>
                </div>
              </div>
            </div>

            {/* Feature Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div
                className="rounded-2xl border border-white/15 p-4 transition hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                <Sparkles className="h-4 w-4 mb-2" style={{ color: '#6ee7b7' }} />
                <h3 className="font-semibold text-sm mb-0.5" style={{ color: '#ffffff' }}>
                  Top Crop Predictions
                </h3>
                <p className="text-xs" style={{ color: '#d1fae5' }}>
                  Analyzes N, P, K, pH, temp, humidity &amp; rainfall to rank best crops.
                </p>
              </div>

              <div
                className="rounded-2xl border border-white/15 p-4 transition hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                <IndianRupee className="h-4 w-4 mb-2" style={{ color: '#fcd34d' }} />
                <h3 className="font-semibold text-sm mb-0.5" style={{ color: '#ffffff' }}>
                  Market Value Calculator
                </h3>
                <p className="text-xs" style={{ color: '#d1fae5' }}>
                  Instant harvest yield &amp; APMC revenue estimates for any farm size.
                </p>
              </div>

              <div
                className="rounded-2xl border border-white/15 p-4 transition hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                <CloudSun className="h-4 w-4 mb-2" style={{ color: '#6ee7b7' }} />
                <h3 className="font-semibold text-sm mb-0.5" style={{ color: '#ffffff' }}>
                  Live Weather Lookup
                </h3>
                <p className="text-xs" style={{ color: '#d1fae5' }}>
                  Autofills local temperature &amp; humidity via Open-Meteo.
                </p>
              </div>

              <div
                className="rounded-2xl border border-white/15 p-4 transition hover:-translate-y-0.5"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                <Languages className="h-4 w-4 mb-2" style={{ color: '#fcd34d' }} />
                <h3 className="font-semibold text-sm mb-0.5" style={{ color: '#ffffff' }}>
                  English, मराठी &amp; हिंदी
                </h3>
                <p className="text-xs" style={{ color: '#d1fae5' }}>
                  One-tap language switch built for easy farmer accessibility.
                </p>
              </div>
            </div>
          </div>

          <div
            className="relative z-10 mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs"
            style={{ color: '#a7f3d0' }}
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" style={{ color: '#6ee7b7' }} /> 22 Standard Crops
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" style={{ color: '#6ee7b7' }} /> 2,200 Dataset Records
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" style={{ color: '#6ee7b7' }} /> RGCOE · Group 7
            </span>
          </div>
        </div>

        {/* Right Side: Sign In / Sign Up Card */}
        <div className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-center bg-white">
          {/* Segmented Mode Toggle */}
          <div className="flex rounded-full bg-emerald-50 p-1 mb-7 border border-emerald-100">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-all ${
                mode === 'login'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-full transition-all ${
                mode === 'signup'
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Sign Up
            </button>
          </div>

          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h3>
          <p className="text-sm text-gray-500 mb-6">
            {mode === 'login'
              ? 'Sign in to access your crop advisor & market tools.'
              : 'Get started in seconds with Google, phone, or email.'}
          </p>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            className="w-full flex items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition mb-4 shadow-sm"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="relative my-4 flex items-center">
            <div className="flex-grow border-t border-gray-200" />
            <span className="mx-3 text-xs text-gray-400">or continue with</span>
            <div className="flex-grow border-t border-gray-200" />
          </div>

          {/* Method Tabs: Email / Phone */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => {
                setMethod('email');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 rounded-xl border py-2 text-xs font-semibold transition ${
                method === 'email'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Mail className="h-4 w-4" /> Email
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('phone');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 rounded-xl border py-2 text-xs font-semibold transition ${
                method === 'phone'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Phone className="h-4 w-4" /> Phone No.
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Email / Password Form */}
          {method === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div className="relative">
                  <User
                    className="h-4 w-4 text-gray-400 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ left: '0.85rem' }}
                  />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: '2.5rem' }}
                    className="w-full rounded-xl border border-gray-200 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div className="relative">
                <Mail
                  className="h-4 w-4 text-gray-400 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ left: '0.85rem' }}
                />
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  className="w-full rounded-xl border border-gray-200 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="relative">
                <Lock
                  className="h-4 w-4 text-gray-400 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ left: '0.85rem' }}
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  className="w-full rounded-xl border border-gray-200 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: 'linear-gradient(120deg, #047857, #10b981)',
                  color: '#ffffff',
                }}
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            /* Phone OTP Form */
            <form onSubmit={handlePhoneSubmit} className="space-y-3.5">
              <div className="relative">
                <Phone
                  className="h-4 w-4 text-gray-400 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ left: '0.85rem' }}
                />
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                  className="w-full rounded-xl border border-gray-200 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {otpSent && (
                <div>
                  <input
                    type="text"
                    placeholder="Enter OTP (demo: 1234)"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 py-2.5 text-sm tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[11px] text-emerald-700 mt-1 text-center">
                    Demo mode: enter any 4 digits (e.g., 1234)
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                style={{
                  background: 'linear-gradient(120deg, #047857, #10b981)',
                  color: '#ffffff',
                }}
              >
                {otpSent ? 'Verify & Continue' : 'Send OTP'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-gray-400">
            Email login powered by Supabase Auth
          </p>
        </div>
      </div>
    </div>
  );
}