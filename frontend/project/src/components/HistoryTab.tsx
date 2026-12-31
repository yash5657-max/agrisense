import { useMemo, useState } from 'react';
import { Search, Trash2, Download, Database, WifiOff } from 'lucide-react';
import { useLang } from '@/context/LangContext';
import { useHistory } from '@/lib/useHistory';

export function HistoryTab() {
  const { t, lang } = useLang();
  const history = useHistory();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history.rows;
    return history.rows.filter(
      (r) =>
        (r.city ?? '').toLowerCase().includes(q) || r.top_crop.toLowerCase().includes(q)
    );
  }, [history.rows, query]);

  function downloadCsv() {
    const header = [
      t.history.city,
      'N',
      'P',
      'K',
      'pH',
      t.climate.temperature,
      t.climate.humidity,
      t.climate.rainfall,
      t.results.heroTitle,
      t.results.matchScore,
      'Date',
    ];
    const escape = (v: string | number | null) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [header.join(',')];
    for (const r of filtered) {
      lines.push(
        [
          escape(r.city ?? t.history.none),
          r.N,
          r.P,
          r.K,
          r.ph,
          r.temperature,
          r.humidity,
          r.rainfall,
          escape(r.top_crop),
          `${r.match_score}%`,
          escape(new Date(r.created_at).toLocaleString(lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'mr-IN')),
        ].join(',')
      );
    }
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agrisense-history.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="animate-rise space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold text-gray-900">{t.history.title}</h2>
          <p className="mt-1 text-sm text-gray-500">{t.history.subtitle}</p>
        </div>
        <button
          onClick={downloadCsv}
          disabled={filtered.length === 0}
          className="flex h-10 items-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-medium text-white shadow-md shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          {t.history.csv}
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.history.search}
            className="h-11 w-full rounded-full border border-gray-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </label>
        <span
          className={`flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-medium ${
            history.dbOk ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}
        >
          {history.dbOk ? <Database className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          {history.dbOk ? 'Supabase' : 'localStorage'}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-gray-400">
            {history.rows.length === 0 ? t.history.empty : t.history.noResults}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70 text-left text-xs uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">{t.history.city}</th>
                  <th className="px-5 py-3 font-medium">N</th>
                  <th className="px-5 py-3 font-medium">P</th>
                  <th className="px-5 py-3 font-medium">K</th>
                  <th className="px-5 py-3 font-medium">pH</th>
                  <th className="px-5 py-3 font-medium">°C</th>
                  <th className="px-5 py-3 font-medium">RH%</th>
                  <th className="px-5 py-3 font-medium">mm</th>
                  <th className="px-5 py-3 font-medium">{t.results.heroTitle}</th>
                  <th className="px-5 py-3 font-medium">{t.results.matchScore}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-gray-50 transition hover:bg-emerald-50/40">
                    <td className="whitespace-nowrap px-5 py-3 text-gray-500">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-gray-700">{r.city ?? t.history.none}</td>
                    <td className="px-5 py-3 tabular-nums text-gray-600">{r.N}</td>
                    <td className="px-5 py-3 tabular-nums text-gray-600">{r.P}</td>
                    <td className="px-5 py-3 tabular-nums text-gray-600">{r.K}</td>
                    <td className="px-5 py-3 tabular-nums text-gray-600">{r.ph}</td>
                    <td className="px-5 py-3 tabular-nums text-gray-600">{r.temperature}</td>
                    <td className="px-5 py-3 tabular-nums text-gray-600">{r.humidity}</td>
                    <td className="px-5 py-3 tabular-nums text-gray-600">{r.rainfall}</td>
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-gray-900">{r.top_crop}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {Math.round(r.match_score)}%
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => history.remove(r.id)}
                        aria-label={t.history.delete}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
