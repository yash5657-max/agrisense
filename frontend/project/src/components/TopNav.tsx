import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe, LogOut, Sprout } from 'lucide-react';
import { useLang } from '@/context/LangContext';
import { languages, type Lang } from '@/lib/i18n';

export type Tab = 'advisor' | 'market' | 'history' | 'about';

const TABS: { id: Tab; key: 'advisor' | 'market' | 'history' | 'about' }[] = [
  { id: 'advisor', key: 'advisor' },
  { id: 'market', key: 'market' },
  { id: 'history', key: 'history' },
  { id: 'about', key: 'about' },
];

interface Props {
  active: Tab;
  onChange: (t: Tab) => void;
  onLogout: () => void;
}

export function TopNav({ active, onChange, onLogout }: Props) {
  const { t, lang, setLang } = useLang();
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const listRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const getTabLabel = (key: 'advisor' | 'market' | 'history' | 'about') => {
    const nav = t.nav as Record<string, string> | undefined;
    if (nav?.[key]) return nav[key];
    if (key === 'market') return lang === 'mr' ? 'बाजारभाव' : lang === 'hi' ? 'बाज़ार भाव' : 'Market';
    return key.charAt(0).toUpperCase() + key.slice(1);
  };

  const measure = useCallback(() => {
    const btn = btnRefs.current[active];
    const list = listRef.current;
    if (!btn || !list) return;
    const bRect = btn.getBoundingClientRect();
    const lRect = list.getBoundingClientRect();
    setIndicator({ left: bRect.left - lRect.left, width: bRect.width });
  }, [active]);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-100/80 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-md shadow-emerald-500/25">
            <Sprout className="h-5.5 w-5.5 text-white" />
          </span>
          <div className="leading-tight">
            <span className="font-display text-lg font-semibold text-gray-900">{t.appName}</span>
            <span className="hidden text-xs text-gray-500 sm:block">{t.tagline}</span>
          </div>
        </div>

        {/* Center pills */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <div
            ref={listRef}
            className="relative flex items-center gap-1 rounded-full bg-emerald-50/90 p-1"
          >
            <span
              className="absolute top-1 h-[calc(100%-0.5rem)] rounded-full bg-white shadow-md shadow-emerald-900/10 transition-all duration-300 ease-out"
              style={{ left: indicator.left, width: indicator.width }}
            />
            {TABS.map(({ id, key }) => (
              <button
                key={id}
                ref={(el) => {
                  btnRefs.current[id] = el;
                }}
                onClick={() => onChange(id)}
                className={`relative z-10 rounded-full px-5 py-2 text-sm font-medium transition-colors duration-200 ${
                  active === id ? 'text-emerald-700' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {getTabLabel(key)}
              </button>
            ))}
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/80 p-1 pl-3">
            <Globe className="h-4 w-4 text-emerald-600" />
            <div className="flex items-center gap-0.5">
              {languages.map(({ code, label }) => (
                <button
                  key={code}
                  onClick={() => setLang(code as Lang)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-all duration-300 ${
                    lang === code
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/40'
                      : 'text-gray-600 hover:bg-emerald-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={onLogout}
            className="flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-white/80 px-4 text-sm font-medium text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">{t.nav.logout}</span>
          </button>
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="border-t border-emerald-100/70 md:hidden">
        <div className="mx-auto flex max-w-7xl gap-1 px-4 py-2">
          {TABS.map(({ id, key }) => (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                active === id
                  ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                  : 'text-gray-600'
              }`}
            >
              {getTabLabel(key)}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}