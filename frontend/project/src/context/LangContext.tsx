import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { dictionaries, type Dict, type Lang } from '@/lib/i18n';

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
}

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
  t: dictionaries.en,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('agrisense-lang');
    return saved === 'mr' || saved === 'hi' ? saved : 'en';
  });
  const [fadeKey, setFadeKey] = useState(0);

  useEffect(() => {
    localStorage.setItem('agrisense-lang', lang);
    document.documentElement.lang = lang === 'en' ? 'en' : lang === 'mr' ? 'mr' : 'hi';
  }, [lang]);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang: (l) => {
        setFadeKey((k) => k + 1);
        setLang(l);
      },
      t: dictionaries[lang],
    }),
    [lang]
  );

  return (
    <LangContext.Provider value={value}>
      <div key={fadeKey} className="animate-langfade">
        {children}
      </div>
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
