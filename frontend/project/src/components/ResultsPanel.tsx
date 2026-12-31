import { useMemo } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  Droplets,
  FlaskConical,
  CalendarDays,
  CheckCircle2,
  AlertTriangle,
  Trophy,
  Leaf,
} from 'lucide-react';
import { useLang } from '@/context/LangContext';
import {
  getCropProfile,
  type CropResult,
  type SoilClimate,
} from '@/lib/cropEngine';
import { MarketCalculator } from './MarketCalculator';

const DOMAINS: Record<string, number> = {
  N: 160,
  P: 100,
  K: 100,
  temperature: 45,
  humidity: 100,
  ph: 14,
  rainfall: 350,
};

const PARAM_LABEL_KEYS = {
  N: 'nitrogen',
  P: 'phosphorus',
  K: 'potassium',
  ph: 'ph',
  temperature: 'temperature',
  humidity: 'humidity',
  rainfall: 'rainfall',
} as const;

export function paramLabelKey(key: keyof SoilClimate) {
  return PARAM_LABEL_KEYS[key];
}

interface Props {
  results: CropResult[];
  input: SoilClimate;
  selectedId: string;
  onSelect: (id: string) => void;
}

export function ResultsPanel({ results, input, selectedId, onSelect }: Props) {
  const { t, lang } = useLang();
  const selected = results.find((r) => r.id === selectedId) ?? results[0];
  const profile = useMemo(() => getCropProfile(selected.id), [selected.id]);
  const alternatives = results.filter((r) => r.id !== selected.id).slice(0, 3);

  const belowIdeal = selected.params.filter((p) => p.value < p.lo);
  const aboveIdeal = selected.params.filter((p) => p.value > p.hi);
  const needsAdjust = [...belowIdeal, ...aboveIdeal];
  const isOptimal = needsAdjust.length === 0;

  const radarData = selected.params.map((p) => ({
    param: t.soil[paramLabelKey(p.key) as 'nitrogen'] ?? t.climate[paramLabelKey(p.key) as 'temperature'],
    you: Math.round((p.value / DOMAINS[p.key]) * 100),
    ideal: Math.round(((p.lo + p.hi) / 2 / DOMAINS[p.key]) * 100),
  }));

  const barData = selected.params.map((p) => ({
    name: t.soil[paramLabelKey(p.key) as 'nitrogen'] ?? t.climate[paramLabelKey(p.key) as 'temperature'],
    match: p.match,
  }));

  const harvestFrom = new Date();
  harvestFrom.setDate(harvestFrom.getDate() + profile.harvestDays[0]);
  const harvestTo = new Date();
  harvestTo.setDate(harvestTo.getDate() + profile.harvestDays[1]);
  const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  const fmt = (d: Date) => d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });

  const adjustParams = needsAdjust
    .map((p) =>
      `${t.soil[paramLabelKey(p.key) as 'nitrogen'] ?? t.climate[paramLabelKey(p.key) as 'temperature']} (${p.value < p.lo ? '↑' : '↓'})`
    )
    .join(', ');

  return (
    <div className="animate-rise space-y-6">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 p-8 text-white shadow-xl shadow-emerald-600/25 md:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-emerald-300/20 blur-2xl" />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-5">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-4xl backdrop-blur">
              {profile.icon}
            </span>
            <div>
              <p className="flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-emerald-100">
                <Trophy className="h-4 w-4" />
                {t.results.heroTitle}
              </p>
              <h2 className="mt-1 font-display text-4xl font-semibold md:text-5xl">{selected.id}</h2>
              <p className="mt-2 text-sm text-emerald-100/90">{t.results.basedOn}</p>
            </div>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-white/15 px-8 py-5 backdrop-blur">
            <span className="text-5xl font-bold tabular-nums">{selected.score}%</span>
            <span className="mt-1 text-xs font-medium uppercase tracking-wider text-emerald-100">
              {t.results.matchScore}
            </span>
          </div>
        </div>

        {/* Also consider */}
        <div className="relative mt-8">
          <p className="mb-3 text-sm font-medium uppercase tracking-widest text-emerald-100">
            {t.results.alsoConsider}
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {alternatives.map((alt) => (
              <button
                key={alt.id}
                onClick={() => onSelect(alt.id)}
                className="group flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-5 py-4 text-left backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20"
              >
                <span className="flex items-center gap-3">
                  <span className="text-2xl">{getCropProfile(alt.id).icon}</span>
                  <span className="font-medium">{alt.id}</span>
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-semibold tabular-nums">
                  {alt.score}%
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Care cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <CareCard
          icon={<FlaskConical className="h-5 w-5" />}
          title={t.care.fertilizer}
          body={profile.fertilizer}
          tint="bg-amber-50 text-amber-700"
        />
        <CareCard
          icon={<Droplets className="h-5 w-5" />}
          title={t.care.watering}
          body={profile.watering}
          tint="bg-sky-50 text-sky-700"
        />
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CalendarDays className="h-5 w-5" />
            </span>
            <h3 className="font-medium text-gray-900">{t.care.harvest}</h3>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">{profile.harvestDays[0]}–{profile.harvestDays[1]} {t.care.fromSow}</p>
          <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
            {t.care.harvestEst}: {fmt(harvestFrom)} – {fmt(harvestTo)}
          </p>
        </div>
      </div>

      {/* Market value calculator */}
      <MarketCalculator results={results} selectedId={selected.id} lang={lang} />

      {/* Growing notes banner */}
      <div
        className={`flex items-start gap-4 rounded-2xl border p-6 shadow-sm ${
          isOptimal
            ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 to-white'
            : 'border-amber-200 bg-gradient-to-r from-amber-50 to-white'
        }`}
      >
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            isOptimal ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}
        >
          {isOptimal ? <CheckCircle2 className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
        </span>
        <div>
          <h3 className={`font-display text-lg font-semibold ${isOptimal ? 'text-emerald-900' : 'text-amber-900'}`}>
            <Leaf className="mr-2 inline h-4 w-4" />
            {t.notes.title} — {isOptimal ? t.notes.optimal : t.notes.adjust}
          </h3>
          <p className={`mt-1.5 leading-relaxed ${isOptimal ? 'text-emerald-800' : 'text-amber-800'}`}>
            {isOptimal
              ? t.notes.optimalText.replace('{crop}', selected.id)
              : t.notes.adjustText.replace('{crop}', selected.id).replace('{params}', adjustParams)}
          </p>
          <p className="mt-2 text-sm text-gray-600 italic">{profile.growingNote}</p>
        </div>
      </div>

      {/* Decision factors */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-6">
          <h3 className="font-display text-2xl font-semibold text-gray-900">
            {t.factors.title} <span className="text-emerald-600">— {t.factors.subtitle}</span>
          </h3>
          <p className="mt-1.5 text-sm text-gray-500">{t.factors.description}</p>
        </div>
        <div className="space-y-3">
          {selected.factors.map((f, i) => {
            const label =
              t.soil[paramLabelKey(f.key) as 'nitrogen'] ?? t.climate[paramLabelKey(f.key) as 'temperature'];
            const levelText =
              f.level === 'high' ? t.factors.high : f.level === 'medium' ? t.factors.medium : t.factors.low;
            return (
              <div key={f.key} className="flex items-center gap-4">
                <span className="w-6 text-right text-xs text-gray-400 tabular-nums">{i + 1}</span>
                <div className="flex w-40 shrink-0 items-center gap-2 md:w-48">
                  <span className="text-sm font-medium text-gray-800">{label}</span>
                  {f.level !== 'low' && (
                    <span
                      className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        f.level === 'high'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {levelText}
                    </span>
                  )}
                </div>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                      f.level === 'high'
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                        : f.level === 'medium'
                          ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                          : 'bg-gray-300'
                    }`}
                    style={{ width: `${f.influence}%` }}
                  />
                </div>
                <span className="w-12 text-right text-sm font-medium text-gray-700 tabular-nums">
                  {f.influence}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dual charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-semibold text-gray-900">{t.charts.radarTitle}</h3>
          <p className="text-sm text-gray-500">{t.charts.radarSubtitle}</p>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="#d1fae5" />
                <PolarAngleAxis dataKey="param" tick={{ fontSize: 11, fill: '#374151' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Radar
                  name={t.charts.ideal}
                  dataKey="ideal"
                  stroke="#94a3b8"
                  fill="#94a3b8"
                  fillOpacity={0.25}
                />
                <Radar
                  name={t.charts.you}
                  dataKey="you"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.4}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-semibold text-gray-900">{t.charts.barTitle}</h3>
          <p className="text-sm text-gray-500">{t.charts.match}</p>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6b7280' }} interval={0} angle={-18} dy={8} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip formatter={(v) => [`${v}%`, t.charts.match]} />
                <Bar dataKey="match" radius={[6, 6, 0, 0]} animationDuration={900}>
                  {barData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.match >= 80 ? '#10b981' : entry.match >= 55 ? '#f59e0b' : '#f87171'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed analysis grid */}
      <div>
        <h3 className="mb-4 font-display text-2xl font-semibold text-gray-900">{t.analysis.title}</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {selected.params.map((p) => {
            const label =
              t.soil[paramLabelKey(p.key) as 'nitrogen'] ?? t.climate[paramLabelKey(p.key) as 'temperature'];
            return (
              <div
                key={p.key}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{label}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.match >= 80
                        ? 'bg-emerald-100 text-emerald-700'
                        : p.match >= 55
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-600'
                    }`}
                  >
                    {p.match}%
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between text-sm">
                  <span className="text-gray-400">{t.analysis.yourValue}</span>
                  <span className="font-semibold text-gray-900 tabular-nums">{p.value}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between text-sm">
                  <span className="text-gray-400">{t.analysis.idealRange}</span>
                  <span className="tabular-nums text-gray-600">
                    {p.lo} – {p.hi}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      p.match >= 80 ? 'bg-emerald-500' : p.match >= 55 ? 'bg-amber-500' : 'bg-red-400'
                    }`}
                    style={{ width: `${p.match}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CareCard({
  icon,
  title,
  body,
  tint,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  tint: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>{icon}</span>
        <h3 className="font-medium text-gray-900">{title}</h3>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-gray-600">{body}</p>
    </div>
  );
}
