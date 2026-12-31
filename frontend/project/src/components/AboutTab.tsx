import { GraduationCap, Users, BookOpen, Cpu } from 'lucide-react';
import { useLang } from '@/context/LangContext';

const MEMBERS = ['Yash Baijnath Pal', 'Siddharth Kale', 'Vishal Johare', 'Vishal Salunke'];

export function AboutTab() {
  const { t } = useLang();
  return (
    <div className="animate-rise mx-auto max-w-3xl space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-emerald-50 p-8 shadow-sm md:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="relative">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/25">
            <GraduationCap className="h-7 w-7 text-white" />
          </span>
          <h2 className="mt-6 font-display text-3xl font-semibold leading-snug text-gray-900">
            {t.about.title}
          </h2>
          <p className="mt-3 inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-medium text-emerald-800">
            {t.about.institute}
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-100 bg-white/80 p-6">
              <h3 className="flex items-center gap-2 font-medium text-gray-900">
                <Users className="h-4 w-4 text-emerald-600" />
                {t.about.team}
              </h3>
              <ul className="mt-3 space-y-1.5 text-sm text-gray-600">
                {MEMBERS.map((m) => (
                  <li key={m} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-gray-100 bg-white/80 p-6">
              <h3 className="flex items-center gap-2 font-medium text-gray-900">
                <BookOpen className="h-4 w-4 text-emerald-600" />
                {t.about.guide}
              </h3>
              <p className="mt-3 text-sm text-gray-600">Prof. P. L. Rahinj</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
        <h3 className="flex items-center gap-2 font-display text-xl font-semibold text-gray-900">
          <Cpu className="h-5 w-5 text-emerald-600" />
          {t.about.techTitle}
        </h3>
        <p className="mt-3 leading-relaxed text-gray-600">{t.about.techBody}</p>
      </div>
    </div>
  );
}
