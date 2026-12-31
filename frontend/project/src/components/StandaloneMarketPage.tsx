import { useState, useMemo } from 'react';
import {
  Calculator,
  IndianRupee,
  Search,
  Sprout,
  TrendingUp,
  Trophy,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

// Reference yield (quintals/acre) and Indian mandi prices (₹/quintal) for all 22 crops
const CROP_MARKET_DATA = [
  { name: 'Rice', emoji: '🌾', yieldPerAcre: 22, pricePerQuintal: 2300 },
  { name: 'Maize', emoji: '🌽', yieldPerAcre: 24, pricePerQuintal: 2225 },
  { name: 'Chickpea', emoji: '🫘', yieldPerAcre: 8, pricePerQuintal: 5650 },
  { name: 'Kidneybeans', emoji: '🫘', yieldPerAcre: 7, pricePerQuintal: 7500 },
  { name: 'Pigeonpeas', emoji: '🌱', yieldPerAcre: 7, pricePerQuintal: 7550 },
  { name: 'Mothbeans', emoji: '🌱', yieldPerAcre: 5, pricePerQuintal: 6800 },
  { name: 'Mungbean', emoji: '🫛', yieldPerAcre: 6, pricePerQuintal: 8682 },
  { name: 'Blackgram', emoji: '🫘', yieldPerAcre: 6, pricePerQuintal: 7400 },
  { name: 'Lentil', emoji: '🍲', yieldPerAcre: 6, pricePerQuintal: 6700 },
  { name: 'Pomegranate', emoji: '🍎', yieldPerAcre: 40, pricePerQuintal: 8000 },
  { name: 'Banana', emoji: '🍌', yieldPerAcre: 160, pricePerQuintal: 1400 },
  { name: 'Mango', emoji: '🥭', yieldPerAcre: 45, pricePerQuintal: 4500 },
  { name: 'Grapes', emoji: '🍇', yieldPerAcre: 80, pricePerQuintal: 4800 },
  { name: 'Watermelon', emoji: '🍉', yieldPerAcre: 120, pricePerQuintal: 900 },
  { name: 'Muskmelon', emoji: '🍈', yieldPerAcre: 80, pricePerQuintal: 1300 },
  { name: 'Apple', emoji: '🍏', yieldPerAcre: 50, pricePerQuintal: 7000 },
  { name: 'Orange', emoji: '🍊', yieldPerAcre: 55, pricePerQuintal: 3200 },
  { name: 'Papaya', emoji: '🍈', yieldPerAcre: 140, pricePerQuintal: 1500 },
  { name: 'Coconut', emoji: '🥥', yieldPerAcre: 45, pricePerQuintal: 3000 },
  { name: 'Cotton', emoji: '☁️', yieldPerAcre: 10, pricePerQuintal: 7121 },
  { name: 'Jute', emoji: '🌿', yieldPerAcre: 12, pricePerQuintal: 5335 },
  { name: 'Coffee', emoji: '☕', yieldPerAcre: 5, pricePerQuintal: 18000 },
];

const BAR_COLORS = [
  '#047857',
  '#059669',
  '#10b981',
  '#34d399',
  '#6ee7b7',
  '#a7f3d0',
  '#a7f3d0',
  '#a7f3d0',
];

export default function StandaloneMarketPage() {
  const [selectedName, setSelectedName] = useState('Rice');
  const [area, setArea] = useState<number>(1);
  const [unit, setUnit] = useState<'acre' | 'hectare'>('acre');
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const [search, setSearch] = useState('');

  const selectedCrop = useMemo(
    () => CROP_MARKET_DATA.find((c) => c.name === selectedName) ?? CROP_MARKET_DATA[0],
    [selectedName]
  );

  const areaInAcres = unit === 'hectare' ? area * 2.47105 : area;
  const activePrice = customPrice ?? selectedCrop.pricePerQuintal;
  const estYield = areaInAcres * selectedCrop.yieldPerAcre;
  const estRevenue = estYield * activePrice;

  const rankedCrops = useMemo(() => {
    return [...CROP_MARKET_DATA]
      .map((c) => ({
        ...c,
        estValue: Math.round(areaInAcres * c.yieldPerAcre * c.pricePerQuintal),
      }))
      .sort((a, b) => b.estValue - a.estValue);
  }, [areaInAcres]);

  const topThree = rankedCrops.slice(0, 3);
  const chartData = rankedCrops.slice(0, 8);

  const filteredCrops = CROP_MARKET_DATA.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Upgraded Hero Header */}
      <div
        className="rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #022c22 0%, #047857 60%, #10b981 100%)',
          color: '#ffffff',
        }}
      >
        <div
          className="pointer-events-none absolute -top-12 -right-12 h-56 w-56 rounded-full blur-3xl opacity-30"
          style={{ background: '#fbbf24' }}
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 shrink-0"
              style={{ background: 'rgba(255,255,255,0.14)' }}
            >
              <Calculator className="w-7 h-7" style={{ color: '#ffffff' }} />
            </span>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold" style={{ color: '#ffffff' }}>
                Market Value Calculator
              </h2>
              <p className="text-sm mt-0.5" style={{ color: '#d1fae5' }}>
                Compare estimated harvest yields &amp; APMC reference revenue across all 22 crops.
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border border-white/20 self-start md:self-auto"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#d1fae5' }}
          >
            <TrendingUp className="h-4 w-4 text-emerald-200" />
            Showing values for {area} {unit === 'acre' ? 'Acre' : 'Hectare'}
            {area !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Calculator Inputs Card */}
      <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2">
            Select Crop
          </label>
          <select
            value={selectedName}
            onChange={(e) => {
              setSelectedName(e.target.value);
              setCustomPrice(null);
            }}
            className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2.5 text-sm font-medium text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {CROP_MARKET_DATA.map((c) => (
              <option key={c.name} value={c.name}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2">
            Farm Area
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min={0.1}
              step={0.5}
              value={area}
              onChange={(e) => setArea(Math.max(0.1, Number(e.target.value)))}
              className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2.5 text-sm font-medium text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'acre' | 'hectare')}
              className="rounded-xl border border-emerald-200 px-3 py-2.5 text-sm font-medium text-emerald-950 bg-emerald-50"
            >
              <option value="acre">Acres</option>
              <option value="hectare">Hectares</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-800 mb-2">
            Market Price (₹ / quintal)
          </label>
          <input
            type="number"
            min={100}
            step={50}
            value={activePrice}
            onChange={(e) => setCustomPrice(Number(e.target.value))}
            className="w-full rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2.5 text-sm font-medium text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-[11px] text-emerald-700 mt-1.5">
            Reference rate — edit for today&apos;s local APMC mandi price
          </p>
        </div>
      </div>

      {/* Output Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm flex items-center justify-between transition hover:-translate-y-0.5 hover:shadow-md">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Estimated Harvest Yield
            </p>
            <p className="text-4xl font-bold text-emerald-950 mt-1">
              {estYield.toFixed(1)}{' '}
              <span className="text-lg font-medium text-emerald-700">quintals</span>
            </p>
            <p className="text-xs text-gray-500 mt-1">
              ~{selectedCrop.yieldPerAcre} q/acre average for {selectedCrop.name}
            </p>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 flex items-center justify-center">
            <Sprout className="w-7 h-7 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-amber-100 p-6 shadow-sm flex items-center justify-between transition hover:-translate-y-0.5 hover:shadow-md">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Estimated Gross Market Value
            </p>
            <p className="text-4xl font-bold text-emerald-950 mt-1">
              ₹{Math.round(estRevenue).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Based on ₹{activePrice.toLocaleString('en-IN')} / quintal
            </p>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-amber-50 flex items-center justify-center">
            <IndianRupee className="w-7 h-7 text-amber-600" />
          </div>
        </div>
      </div>

      {/* Top 3 Highest Value Crops */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="h-5 w-5 text-amber-500" />
          <h3 className="text-lg font-bold text-gray-900">
            Top 3 Highest Estimated Gross Value Crops
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((crop, idx) => (
            <button
              key={crop.name}
              type="button"
              onClick={() => {
                setSelectedName(crop.name);
                setCustomPrice(null);
              }}
              className={`text-left rounded-3xl p-5 border transition hover:-translate-y-1 hover:shadow-md ${
                idx === 0
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-white border-emerald-100'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{crop.emoji}</span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  style={{
                    background: idx === 0 ? '#047857' : '#ecfdf5',
                    color: idx === 0 ? '#ffffff' : '#047857',
                  }}
                >
                  #{idx + 1} Highest
                </span>
              </div>
              <p className="font-bold text-lg text-gray-900">{crop.name}</p>
              <p className="text-2xl font-bold text-emerald-800 mt-0.5">
                ₹{crop.estValue.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {crop.yieldPerAcre} q/ac · ₹{crop.pricePerQuintal.toLocaleString('en-IN')}/q
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Bar Chart + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top 8 Chart */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-gray-900">Top 8 Crop Revenue (₹)</h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={90}
                  tick={{ fontSize: 12, fill: '#374151' }}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `₹${Number(value).toLocaleString('en-IN')}`,
                    'Est. Gross Value',
                  ]}
                />
                <Bar dataKey="estValue" radius={[0, 8, 8, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={BAR_COLORS[index] || '#a7f3d0'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* All 22 Crops Table */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-bold text-gray-900">
              All 22 Crops Reference Table
            </h3>
            <div className="relative">
              <Search
                className="w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ left: '0.75rem' }}
              />
              <input
                type="text"
                placeholder="Search crop..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.4rem' }}
                className="pr-3 py-2 rounded-xl border border-emerald-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-emerald-50 text-emerald-900 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Crop</th>
                  <th className="py-2.5 px-3">Avg Yield</th>
                  <th className="py-2.5 px-3">Ref. Price / q</th>
                  <th className="py-2.5 px-3">Est. Value</th>
                </tr>
              </thead>
              <tbody>
                {filteredCrops.map((c) => {
                  const value = areaInAcres * c.yieldPerAcre * c.pricePerQuintal;
                  const isSelected = c.name === selectedName;
                  return (
                    <tr
                      key={c.name}
                      onClick={() => {
                        setSelectedName(c.name);
                        setCustomPrice(null);
                      }}
                      className={`border-b border-gray-100 cursor-pointer transition ${
                        isSelected ? 'bg-emerald-50/90' : 'hover:bg-emerald-50/50'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-medium">
                        {c.emoji} {c.name}
                      </td>
                      <td className="py-2.5 px-3">{c.yieldPerAcre} q/acre</td>
                      <td className="py-2.5 px-3">
                        ₹{c.pricePerQuintal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-800">
                        ₹{Math.round(value).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-gray-400 mt-3">
            Reference rates and yields are approximate estimates for planning. Verify daily prices
            at your local APMC mandi or Agmarknet.
          </p>
        </div>
      </div>
    </div>
  );
}