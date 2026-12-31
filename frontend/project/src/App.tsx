import { ChatWidget } from '@/components/ChatWidget';
import { useEffect, useState } from 'react';
import { LangProvider, useLang } from '@/context/LangContext';
import { AuthPage } from '@/components/AuthPage';
import { TopNav, type Tab } from '@/components/TopNav';
import { Advisor } from '@/components/Advisor';
import { HistoryTab } from '@/components/HistoryTab';
import { AboutTab } from '@/components/AboutTab';
import StandaloneMarketPage from '@/components/StandaloneMarketPage';
import { ToastStack, type Toast } from '@/components/Toast';
import { supabase } from '@/lib/supabase';

function Shell() {
  const { t } = useLang();
  const [user, setUser] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [tab, setTab] = useState<Tab>('advisor');
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    // Check for an existing Supabase session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user?.email ?? null);
      setLoadingAuth(false);
    });

    // Listen for login / signup / logout changes automatically
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  function pushToast(toast: Omit<Toast, 'id'>) {
    setToasts((prev) => [...prev.slice(-3), { ...toast, id: Date.now() + Math.random() }]);
  }

  function login(username: string) {
    setUser(username);
  }

  async function logout() {
    await supabase.auth.signOut();
    localStorage.removeItem('agrisense-user');
    setUser(null);
  }

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafaf7] text-sm text-gray-500">
        Loading AgriSense...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onLogin={login} />;
  }

  return (
    <div className="min-h-screen bg-[#fafaf7] text-gray-900">
      <TopNav active={tab} onChange={setTab} onLogout={logout} />
      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        {tab === 'advisor' && <Advisor onToast={pushToast} />}
        {tab === 'market' && <StandaloneMarketPage />}
        {tab === 'history' && <HistoryTab />}
        {tab === 'about' && <AboutTab />}
      </main>
      <ToastStack toasts={toasts} dismiss={(id) => setToasts((prev) => prev.filter((x) => x.id !== id))} />
      <ChatWidget />
      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        {t.appName} — {t.tagline}
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  );
}