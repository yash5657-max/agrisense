import { useState } from 'react';
import { supabase } from '@/lib/supabase';

type Status = 'idle' | 'loading' | 'success' | 'duplicate' | 'error';

export function SignupForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      return;
    }
    setStatus('loading');
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: trimmed.toLowerCase() });

    if (error) {
      if (error.code === '23505') {
        setStatus('duplicate');
      } else {
        setStatus('error');
      }
      return;
    }
    setStatus('success');
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'idle') setStatus('idle');
          }}
          placeholder="you@example.com"
          aria-label="Email address"
          className="h-12 flex-1 rounded-full border border-white/15 bg-white/10 px-5 text-cream placeholder:text-cream/40 outline-none transition focus:border-amber-400/60 focus:bg-white/15 focus:ring-2 focus:ring-amber-400/30"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="h-12 shrink-0 rounded-full bg-amber-500 px-7 font-medium text-ember-950 transition hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:ring-offset-2 focus:ring-offset-ember-950 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'loading' ? 'Joining…' : 'Get the bulletin'}
        </button>
      </div>
      <p className="mt-3 min-h-5 text-sm" role="status" aria-live="polite">
        {status === 'success' && (
          <span className="text-emerald-400">You are on the list — first bulletin lands next month.</span>
        )}
        {status === 'duplicate' && (
          <span className="text-amber-400">This email is already subscribed. The next bulletin is yours already.</span>
        )}
        {status === 'error' && (
          <span className="text-red-400">Please enter a valid email address and try again.</span>
        )}
      </p>
    </form>
  );
}
