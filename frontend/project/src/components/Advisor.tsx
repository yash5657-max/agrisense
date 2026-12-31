import { useState, type FormEvent } from 'react';
import { CloudSun, TreeDeciduous, Loader2 } from 'lucide-react';
import { useLang } from '@/context/LangContext';
import { getLiveWeather } from '@/lib/weather';
import { rankCrops, remotePredict, type CropResult, type SoilClimate } from '@/lib/cropEngine';
import { ResultsPanel, paramLabelKey } from '@/components/ResultsPanel';
import { useHistory } from '@/lib/useHistory';
import { supabase } from '@/lib/supabase';
import type { Toast } from '@/components/Toast';

interface SliderSpec {
  key: keyof SoilClimate;
  label: string;
  min: number;
  max: number;
  step: number;
}

const DEFAULTS: SoilClimate = {
  N: 90,
  P: 42,
  K: 43,
  temperature: 25,
  humidity: 65,
  ph: 6.5,
  rainfall: 120,
};

export function Advisor({ onToast }: { onToast: (t: Toast) => void }) {
  const { t } = useLang();
  const history = useHistory();
  const [city, setCity] = useState('');
  const [fetching, setFetching] = useState(false);
  const [cityLabel, setCityLabel] = useState<string | null>(null);
  const [input, setInput] = useState<SoilClimate>(DEFAULTS);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<CropResult[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const soilSliders: SliderSpec[] = [
    { key: 'N', label: t.soil.nitrogen, min: 0, max: 160, step: 1 },
    { key: 'P', label: t.soil.phosphorus, min: 5, max: 100, step: 1 },
    { key: 'K', label: t.soil.potassium, min: 5, max: 100, step: 1 },
    { key: 'ph', label: t.soil.ph, min: 3.5, max: 9.5, step: 0.1 },
  ];
  const climateSliders: SliderSpec[] = [
    { key: 'temperature', label: t.climate.temperature, min: 5, max: 45, step: 0.5 },
    { key: 'humidity', label: t.climate.humidity, min: 10, max: 100, step: 1 },
    { key: 'rainfall', label: t.climate.rainfall, min: 0, max: 350, step: 5 },
  ];

  async function handleFetch(e: FormEvent) {
    e.preventDefault();
    const q = city.trim();
    if (!q) return;
    setFetching(true);
    try {
      const wx = await getLiveWeather(q);
      setInput((prev) => ({ ...prev, temperature: wx.temperature, humidity: wx.humidity }));
      setCityLabel(wx.name);
      onToast({ id: Date.now(), kind: 'success', text: t.weather.success.replace('{city}', wx.name) });
    } catch (err) {
      const networkish = err instanceof TypeError;
      onToast({
        id: Date.now(),
        kind: 'error',
        text: networkish ? t.weather.networkFail : t.weather.fail,
      });
    } finally {
      setFetching(false);
    }
  }

  async function handleAnalyze() {
    setScanning(true);
    setResults(null);
    const started = Date.now();
    let out: CropResult[];
    const remote = await remotePredict(input);
    if (remote) {
      out = remote;
    } else {
      out = rankCrops(input);
    }
    const elapsed = Date.now() - started;
    if (elapsed < 900) {
      await new Promise((r) => setTimeout(r, 900 - elapsed));
    }
    setResults(out);
    setSelectedId(out[0].id);
    setScanning(false);

    // Save to local history
    history.add(cityLabel, input, out[0].id, out[0].score);

    // Also save to Supabase predictions table if logged in
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { error } = await supabase.from('predictions').insert({
          user_id: user.id,
          n: input.N,
          p: input.P,
          k: input.K,
          temperature: input.temperature,
          humidity: input.humidity,
          ph: input.ph,
          rainfall: input.rainfall,
          recommended_crop: out[0].id,
          confidence: out[0].score,
          top_3: out.slice(0, 3).map((c) => ({ crop: c.id, confidence: c.score })),
        });
        if (error) {
          console.error('Supabase insert error:', error.message);
        }
      }
    } catch (err) {
      console.error('Failed to save prediction to Supabase:', err);
    }
  }

  return (
    <div className="space-y-6">
      {/* Live weather bar */}
      <form
        onSubmit={handleFetch}
        className="flex flex-col gap-3 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50 via-white to-emerald-50 p-4 shadow-sm sm:flex-row sm:items-center"
      >
        <label className="flex flex-1 items-center gap-3">
          <CloudSun className="h-5 w-5 shrink-0 text-sky-600" />
          <div className="w-full">
            <p className="text-xs font-medium uppercase tracking-wide text-sky-700">{t.weather.title}</p>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t.weather.placeholder}
              className="mt-0.5 w-full rounded-lg border border-sky-200/70 bg-white/80 px-3 py-2 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
            />
          </div>
        </label>
        <button
          type="submit"
          disabled={fetching}
          className="h-10 shrink-0 rounded-full bg-sky-500 px-6 text-sm font-medium text-white shadow-md shadow-sky-500/25 transition hover:-translate-y-0.5 hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {fetching ? t.weather.fetching : t.weather.fetch}
        </button>
      </form>

      {/* Input cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        <SliderCard title={t.soil.title} sliders={soilSliders} input={input} setInput={setInput} tint="emerald" />
        <SliderCard title={t.climate.title} sliders={climateSliders} input={input} setInput={setInput} tint="sky" />
      </div>

      {/* CTA */}
      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={scanning}
          className="group relative flex h-14 items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700 px-10 text-lg font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/40 disabled:cursor-wait"
        >
          <span className="absolute inset-0 rounded-full ring-2 ring-emerald-400/40 transition group-hover:ring-4 group-hover:animate-pulse" />
          {scanning ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {t.scanning}
            </>
          ) : (
            <>
              <TreeDeciduous className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
              {t.analyze}
            </>
          )}
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
        </button>
      </div>

      {scanning && (
        <div className="animate-rise rounded-2xl border border-emerald-100 bg-emerald-50/60 px-6 py-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-emerald-800">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t.scanning}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
            <div className="animate-scan h-full w-1/2 rounded-full bg-gradient-to-r from-emerald-300 via-emerald-500 to-emerald-300" />
          </div>
        </div>
      )}

      {results && !scanning && selectedId && (
        <ResultsPanel
          results={results}
          input={input}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      )}
    </div>
  );
}

function SliderCard({
  title,
  sliders,
  input,
  setInput,
  tint,
}: {
  title: string;
  sliders: SliderSpec[];
  input: SoilClimate;
  setInput: (fn: (prev: SoilClimate) => SoilClimate) => void;
  tint: 'emerald' | 'sky';
}) {
  const accent = tint === 'emerald' ? '#10b981' : '#0ea5e9';
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <h3 className="font-display text-lg font-semibold text-gray-900">{title}</h3>
      <div className="mt-5 space-y-5">
        {sliders.map(({ key, label, min, max, step }) => (
          <div key={key}>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">{label}</label>
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums"
                style={{ backgroundColor: `${accent}18`, color: accent }}
              >
                {input[key]}
              </span>
            </div>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={input[key]}
              onChange={(e) => setInput((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
              className="w-full accent-emerald-500"
              style={{ accentColor: accent }}
              aria-label={label}
            />
          </div>
        ))}
      </div>
    </div>
  );
}