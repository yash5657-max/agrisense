import { useState, type FormEvent } from 'react';
import { Sprout, Lock, User, Eye, EyeOff } from 'lucide-react';
import { useLang } from '@/context/LangContext';

const CREDENTIALS = [
  { username: 'yash', password: 'crop2026' },
  { username: 'group7', password: 'rgcoe2026' },
];

export function LoginScreen({ onLogin }: { onLogin: (username: string) => void }) {
  const { t } = useLang();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = CREDENTIALS.some(
      (c) => c.username === username.trim().toLowerCase() && c.password === password
    );
    if (ok) {
      onLogin(username.trim().toLowerCase());
    } else {
      setError(true);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-emerald-100">
      <FloatingLeaves />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4">
        <div className="animate-rise w-full max-w-md rounded-3xl border border-white/60 bg-white/40 p-10 shadow-2xl shadow-emerald-900/10 backdrop-blur-xl">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/30">
              <Sprout className="h-8 w-8 text-white" />
            </span>
            <h1 className="mt-5 font-display text-3xl font-semibold text-gray-900">
              {t.appName}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{t.tagline}</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <label className="relative block">
              <User className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-emerald-600" />
              <input
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError(false);
                }}
                placeholder={t.login.usernamePh}
                autoComplete="username"
                className="h-12 w-full rounded-xl border border-emerald-200/70 bg-white/70 pl-11 pr-4 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </label>
            <label className="relative block">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-emerald-600" />
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                placeholder={t.login.passwordPh}
                autoComplete="current-password"
                className="h-12 w-full rounded-xl border border-emerald-200/70 bg-white/70 pl-11 pr-11 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-emerald-600"
              >
                {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </label>

            {error && (
              <p className="animate-shake rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">
                {t.login.error}
              </p>
            )}

            <button
              type="submit"
              className="group relative mt-2 h-12 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 font-medium text-white shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-emerald-500/30 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              <span className="relative z-10">{t.login.submit}</span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </button>
          </form>

          <p className="mt-6 rounded-xl bg-emerald-50/80 px-4 py-3 text-center text-xs text-emerald-800">
            {t.login.hint}
          </p>
        </div>
      </div>
    </div>
  );
}

function FloatingLeaves() {
  const leaves = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: `${(i * 37) % 100}%`,
    size: 18 + ((i * 13) % 30),
    delay: `${(i * 1.7) % 12}s`,
    duration: `${12 + ((i * 3) % 10)}s`,
    opacity: 0.12 + ((i % 4) * 0.05),
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {leaves.map((l) => (
        <span
          key={l.id}
          className="absolute animate-floatup text-emerald-600"
          style={{
            left: l.left,
            bottom: '-8%',
            fontSize: l.size,
            animationDelay: l.delay,
            animationDuration: l.duration,
            opacity: l.opacity,
          }}
        >
          🌿
        </span>
      ))}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-300/30 blur-3xl" />
    </div>
  );
}
