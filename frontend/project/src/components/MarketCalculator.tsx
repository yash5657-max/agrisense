import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import { Scale, IndianRupee, Calculator, Package, CalendarCheck, Info } from 'lucide-react';
import { useLang } from '@/context/LangContext';
import { getCropProfile, type CropResult } from '@/lib/cropEngine';

type Unit = 'acre' | 'hectare';

interface Props {
  results: CropResult[];
  selectedId: string;
  lang: string;
}

export function MarketCalculator({ results, selectedId, lang }: Props) {
  const { t } = useLang();
  const [area, setArea] = useState(1);
  const [unit, setUnit] = useState<Unit>('acre');
  const [price, setPrice] = useState(() => getCropProfile(selectedId).refPrice);

  // Re-seed the reference price whenever the selected crop changes
  useEffect(() => {
    setPrice(getCropProfile(selectedId).refPrice);
  }, [selectedId]);

  const selected = results.find((r) => r.id === selectedId) ?? results[0];
  const profile = getCropProfile(selected.id);

  const areaInAcres = unit === 'acre' ? area : area * 2.471;
  const avgYield = (profile.yieldQtlAcre[0] + profile.yieldQtlAcre[1]) / 2;
  const harvest = useMemo(
    () => Math.round(areaInAcres * avgYield * 10) / 10,
    [areaInAcres, avgYield]
  );
  const revenue = Math.round(harvest * price);

  const fmtINR = (v: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(v);

  const fmtNum = (v: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(v);

  const comparison = useMemo(
    () =>
      results.slice(0, 4).map((r) => {
        const p = getCropProfile(r.id);
        const y = (p.yieldQtlAcre[0] + p.yieldQtlAcre[1]) / 2;
        return {
          id: r.id,
          icon: p.icon,
          score: r.score,
          revenue: Math.round(areaInAcres * y * p.refPrice),
        };
      }),
    [results, areaInAcres]
  );
  const maxRevenue = Math.max(...comparison.map((c) => c.revenue), 1);

  const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  const harvestFrom = new Date();
  harvestFrom.setDate(harvestFrom.getDate() + profile.harvestDays[0]);
  const harvestTo = new Date();
  harvestTo.setDate(harvestTo.getDate() + profile.harvestDays[1]);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
      <h3 className="flex items-center gap-2.5 font-display text-2xl font-semibold text-gray-900">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Calculator className="h-5 w-5" />
        </span>
        {t.market.title}
      </h3>

      {/* Inputs row */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-5">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Scale className="h-4 w-4 text-emerald-600" />
            {t.market.farmArea}
          </label>
          <div className="mt-3 flex gap-2">
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={area}
              onChange={(e) => setArea(Math.max(0.1, Number(e.target.value) || 0.1))}
              className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              aria-label={t.market.farmArea}
            />
            <div className="flex shrink-0 rounded-xl bg-gray-100 p-1">
              {(['acre', 'hectare'] as Unit[]).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnit(u)}
                  className={`rounded-lg px-3.5 text-sm font-medium transition-all duration-300 ${
                    unit === u ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/40' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {u === 'acre' ? t.market.acres : t.market.hectares}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-5">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <IndianRupee className="h-4 w-4 text-emerald-600" />
            {t.market.marketPrice}
          </label>
          <div className="mt-3">
            <input
              type="number"
              min={1}
              step={10}
              value={price}
              onChange={(e) => setPrice(Math.max(1, Number(e.target.value) || 1))}
              className="h-11 w-full rounded-xl border border-gray-200 bg-white px-4 text-gray-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              aria-label={t.market.marketPrice}
            />
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
              <Info className="h-3 w-3" />
              {t.market.refRate}
            </span>
          </div>
        </div>
      </div>

      {/* Output cards */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white p-5 ring-1 ring-emerald-100">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-800">
            <Package className="h-4 w-4" />
            {t.market.estHarvest}
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-gray-900 tabular-nums">
            {fmtNum(harvest)} <span className="text-lg text-emerald-700">{t.market.qtl}</span>
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {t.market.avgYield}: {profile.yieldQtlAcre[0]}–{profile.yieldQtlAcre[1]} {t.market.qtl}/{t.market.acres.toLowerCase()}
          </p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-white p-5 ring-1 ring-amber-100">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-800">
            <IndianRupee className="h-4 w-4" />
            {t.market.estRevenue}
          </div>
          <p className="mt-2 font-display text-3xl font-semibold text-gray-900 tabular-nums">{fmtINR(revenue)}</p>
          <p className="mt-1 text-xs text-gray-500">
            {fmtNum(price)} × {fmtNum(harvest)} {t.market.qtl}
          </p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-white p-5 ring-1 ring-sky-100">
          <div className="flex items-center gap-2 text-sm font-medium text-sky-800">
            <CalendarCheck className="h-4 w-4" />
            {t.market.saleWindow}
          </div>
          <p className="mt-2 text-sm font-medium text-gray-900">
            {fmtDate(harvestFrom)} – {fmtDate(harvestTo)}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {profile.harvestDays[0]}–{profile.harvestDays[1]} {t.care.fromSow}
          </p>
        </div>
      </div>

      {/* Profitability comparison */}
      <div className="mt-6">
        <h4 className="font-medium text-gray-900">{t.market.comparisonTitle}</h4>
        <p className="text-sm text-gray-500">{t.market.comparisonSub}</p>
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison} margin={{ top: 24, right: 16, left: 8, bottom: 4 }}>
              <XAxis
                dataKey="id"
                tick={{ fontSize: 11, fill: '#374151' }}
                tickFormatter={(v: string) => {
                  const c = comparison.find((x) => x.id === v);
                  return c ? `${c.icon} ${v}` : v;
                }}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#9ca3af' }}
                tickFormatter={(v: number) => `₹${new Intl.NumberFormat('en-IN', { notation: 'compact' }).format(v)}`}
              />
              <Tooltip
                formatter={(v, _n, item) => {
                  const idx = (item as { index?: number } | undefined)?.index ?? 0;
                  return [fmtINR(Number(v)), `${t.charts.match} ${comparison[idx]?.score ?? ''}%`];
                }}
              />
              <Bar dataKey="revenue" radius={[8, 8, 0, 0]} animationDuration={800}>
                <LabelList
                  dataKey="revenue"
                  position="top"
                  formatter={(v) => fmtINR(Number(v))}
                  style={{ fontSize: 10, fill: '#374151', fontWeight: 600 }}
                />
                {comparison.map((c, i) => (
                  <Cell
                    key={c.id}
                    fill={c.id === selected.id ? '#10b981' : i === 0 ? '#34d399' : '#a7f3d0'}
                    stroke={c.id === selected.id ? '#047857' : 'none'}
                    strokeWidth={c.id === selected.id ? 2 : 0}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-right text-[11px] text-gray-400">
          {t.results.matchScore}: {selected.score}% · max ₹{new Intl.NumberFormat('en-IN', { notation: 'compact' }).format(maxRevenue)}
        </p>
      </div>

      <p className="mt-6 flex items-start gap-2 rounded-xl bg-gray-50 px-4 py-3 text-xs leading-relaxed text-gray-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {t.market.disclaimer}
      </p>
    </div>
  );
}
