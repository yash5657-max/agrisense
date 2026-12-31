export interface SoilClimate {
  N: number;
  P: number;
  K: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
}

export interface Range {
  lo: number;
  hi: number;
}

export interface CropProfile {
  id: string;
  icon: string;
  ideal: Record<keyof SoilClimate, Range>;
  fertilizer: string;
  watering: string;
  harvestDays: [number, number];
  growingNote: string;
  /** Approximate yield range in quintals per acre */
  yieldQtlAcre: [number, number];
  /** Reference Indian mandi price in ₹ per quintal */
  refPrice: number;
}

export interface ParamResult {
  key: keyof SoilClimate;
  value: number;
  lo: number;
  hi: number;
  match: number;
}

export interface Factor {
  key: keyof SoilClimate;
  influence: number;
  level: 'high' | 'medium' | 'low';
  match: number;
}

export interface CropResult {
  id: string;
  score: number;
  params: ParamResult[];
  factors: Factor[];
}

const CROPS: CropProfile[] = [
  {
    id: 'Rice',
    icon: '🌾',
    ideal: {
      N: { lo: 80, hi: 120 },
      P: { lo: 35, hi: 60 },
      K: { lo: 35, hi: 55 },
      temperature: { lo: 22, hi: 30 },
      humidity: { lo: 70, hi: 90 },
      ph: { lo: 5.5, hi: 6.5 },
      rainfall: { lo: 150, hi: 300 },
    },
    fertilizer:
      'Basal dose of 50:25:25 NPK kg/ha at transplanting; top-dress urea in 2 splits at tillering and panicle initiation. Add zinc sulfate if leaves show yellowing between veins.',
    watering:
      'Keep fields flooded 5 cm during vegetative stage, alternate wetting and drying after tillering, drain 2 weeks before harvest.',
    harvestDays: [110, 135],
    growingNote:
      'Transplant 21-day seedlings 20 cm apart on puddled beds. Watch for stem borer at tillering and apply neem oil spray in the evening.',
    yieldQtlAcre: [20, 25],
    refPrice: 2200,
  },
  {
    id: 'Maize',
    icon: '🌽',
    ideal: {
      N: { lo: 70, hi: 110 },
      P: { lo: 40, hi: 60 },
      K: { lo: 30, hi: 55 },
      temperature: { lo: 21, hi: 30 },
      humidity: { lo: 55, hi: 75 },
      ph: { lo: 5.8, hi: 7.0 },
      rainfall: { lo: 60, hi: 120 },
    },
    fertilizer:
      '120:60:40 NPK kg/ha; apply nitrogen in 3 splits (knee-high, tasseling, grain fill). Cross-dress with 1% zinc spray at 4-leaf stage.',
    watering:
      'Critical stages are knee-high and tasseling — irrigate every 7–10 days; avoid waterlogging at silking.',
    harvestDays: [95, 115],
    growingNote:
      'Sow in 60 × 20 cm spacing. Detassel 50% of plants if seed plot. Scout for fall armyworm whorl damage weekly.',
    yieldQtlAcre: [25, 35],
    refPrice: 2090,
  },
  {
    id: 'Cotton',
    icon: '🧵',
    ideal: {
      N: { lo: 90, hi: 130 },
      P: { lo: 40, hi: 60 },
      K: { lo: 40, hi: 65 },
      temperature: { lo: 25, hi: 33 },
      humidity: { lo: 55, hi: 80 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 90, hi: 200 },
    },
    fertilizer:
      'Split 100:50:50 NPK kg/ha — 20% nitrogen at sowing, 40% at squaring, 40% at boll development. Foliar 2% DAP at peak bloom.',
    watering:
      'Irrigate at 20–25 day intervals during squaring and boll development; skip irrigation near picking to avoid lint staining.',
    harvestDays: [150, 180],
    growingNote:
      'Space plants 90 × 60 cm for Bt hybrids. Remove and destroy fallen squares to break pink bollworm cycles; use pheromone traps from week 7.',
    yieldQtlAcre: [8, 12],
    refPrice: 7100,
  },
  {
    id: 'Pomegranate',
    icon: '🍒',
    ideal: {
      N: { lo: 50, hi: 90 },
      P: { lo: 35, hi: 60 },
      K: { lo: 35, hi: 65 },
      temperature: { lo: 25, hi: 35 },
      humidity: { lo: 40, hi: 65 },
      ph: { lo: 6.5, hi: 7.5 },
      rainfall: { lo: 50, hi: 100 },
    },
    fertilizer:
      '600:250:250 g NPK per bearing tree per year in two splits plus 20 kg FYM; foliar 2% calcium nitrate reduces fruit cracking.',
    watering:
      'Drip 30–50 L/tree weekly; restrict water slightly near maturity to deepen colour and sweetness.',
    harvestDays: [1095, 1460],
    growingNote:
      'Trees bear commercially from year 3. Bag fruits at egg-size to beat fruit borer, and harvest at glossy deep-red rind stage.',
    yieldQtlAcre: [40, 60],
    refPrice: 7000,
  },
  {
    id: 'Chickpea',
    icon: '🥬',
    ideal: {
      N: { lo: 20, hi: 50 },
      P: { lo: 40, hi: 65 },
      K: { lo: 25, hi: 45 },
      temperature: { lo: 18, hi: 26 },
      humidity: { lo: 40, hi: 60 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 40, hi: 100 },
    },
    fertilizer:
      'Seed-inoculate with Rhizobium; apply 20:40 NPK kg/ha basal and 2% urea foliar at pod-fill if leaves pale.',
    watering:
      'One pre-sowing irrigation plus one at pod formation (75 days) is usually sufficient — deep taproot mines stored moisture.',
    harvestDays: [100, 115],
    growingNote:
      'Sow in October–November rows 30 × 10 cm. Graft PDFLR-tolerant varieties; watch pod borer with pheromone traps and bird perches.',
    yieldQtlAcre: [8, 12],
    refPrice: 5450,
  },
  {
    id: 'Banana',
    icon: '🍌',
    ideal: {
      N: { lo: 80, hi: 120 },
      P: { lo: 40, hi: 70 },
      K: { lo: 40, hi: 60 },
      temperature: { lo: 25, hi: 32 },
      humidity: { lo: 70, hi: 90 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 80, hi: 200 },
    },
    fertilizer:
      '200:60:200 g NPK per plant per year in 3–4 splits plus 20 kg FYM; 0.5% zinc spray at the 4th month.',
    watering:
      'Weekly irrigation in summer and fortnightly in winter; drip at 10–15 L/plant/day keeps bunch weight high.',
    harvestDays: [330, 365],
    growingNote:
      'Prop plants against wind and cover bunches with old banana leaves for clean, blemish-free fingers.',
    yieldQtlAcre: [250, 350],
    refPrice: 1500,
  },
  {
    id: 'Mango',
    icon: '🥭',
    ideal: {
      N: { lo: 60, hi: 100 },
      P: { lo: 30, hi: 60 },
      K: { lo: 30, hi: 55 },
      temperature: { lo: 24, hi: 33 },
      humidity: { lo: 60, hi: 85 },
      ph: { lo: 5.5, hi: 7.5 },
      rainfall: { lo: 75, hi: 180 },
    },
    fertilizer:
      'FYM 50 kg + 1 kg NPK per bearing tree in monsoon; foliar boron before flowering reduces fruit drop.',
    watering:
      'Deep irrigate every 10–15 days during fruit development; withhold water 2 months pre-flowering to induce bloom.',
    harvestDays: [1095, 1460],
    growingNote:
      'Grafted varieties bear from year 3–4. Harvest at mature-green stage and de-sap for 30 minutes before packing.',
    yieldQtlAcre: [60, 100],
    refPrice: 4500,
  },
  {
    id: 'Grapes',
    icon: '🍇',
    ideal: {
      N: { lo: 60, hi: 100 },
      P: { lo: 50, hi: 80 },
      K: { lo: 50, hi: 80 },
      temperature: { lo: 20, hi: 30 },
      humidity: { lo: 60, hi: 80 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 50, hi: 120 },
    },
    fertilizer:
      'Basal 500 g NPK per vine + 20 kg FYM; foliar 0.2% urea + 2% DAP at berry set.',
    watering:
      'Drip 25–40 L/vine/day; restrict water around pruning to encourage cane maturity.',
    harvestDays: [365, 420],
    growingNote:
      'Two pruning rounds (October and April) stagger the harvest; bag bunches for export-grade berries.',
    yieldQtlAcre: [100, 140],
    refPrice: 5000,
  },
  {
    id: 'Watermelon',
    icon: '🍉',
    ideal: {
      N: { lo: 60, hi: 90 },
      P: { lo: 40, hi: 60 },
      K: { lo: 40, hi: 60 },
      temperature: { lo: 25, hi: 32 },
      humidity: { lo: 60, hi: 85 },
      ph: { lo: 6.0, hi: 7.0 },
      rainfall: { lo: 60, hi: 120 },
    },
    fertilizer:
      '60:40:40 NPK kg/ha basal + 1% urea foliar at vine run; potassium at fruit set lifts sweetness.',
    watering:
      'Drip alternate days 5–8 L/plant; reduce water at ripening to concentrate sugars.',
    harvestDays: [80, 95],
    growingNote:
      'Place straw under fruits to prevent rot; pick when the tendril nearest the fruit dries and the ground spot turns yellow.',
    yieldQtlAcre: [120, 160],
    refPrice: 1200,
  },
  {
    id: 'Muskmelon',
    icon: '🍈',
    ideal: {
      N: { lo: 55, hi: 85 },
      P: { lo: 35, hi: 60 },
      K: { lo: 35, hi: 60 },
      temperature: { lo: 24, hi: 31 },
      humidity: { lo: 55, hi: 80 },
      ph: { lo: 6.0, hi: 7.0 },
      rainfall: { lo: 55, hi: 115 },
    },
    fertilizer:
      '50:35:35 NPK kg/ha basal + weekly foliar 19:19:19 from fruit set.',
    watering:
      'Drip small doses daily; uneven moisture causes fruit cracking.',
    harvestDays: [75, 90],
    growingNote:
      'Pick at full-slip stage early morning; the single harvest window lasts only 5–7 days, so arrange transport in advance.',
    yieldQtlAcre: [100, 140],
    refPrice: 1500,
  },
  {
    id: 'Apple',
    icon: '🍎',
    ideal: {
      N: { lo: 50, hi: 80 },
      P: { lo: 40, hi: 60 },
      K: { lo: 40, hi: 60 },
      temperature: { lo: 18, hi: 24 },
      humidity: { lo: 70, hi: 90 },
      ph: { lo: 5.5, hi: 6.5 },
      rainfall: { lo: 80, hi: 180 },
    },
    fertilizer:
      'Mature orchard: 700 g N + 350 g P + 700 g K per tree per year in splits; 0.3% borax at pink bud.',
    watering:
      'Irrigate every 15 days April–September; mulch the orchard floor to conserve moisture.',
    harvestDays: [1825, 2555],
    growingNote:
      'Needs 800–1,100 chilling hours; trees bear from year 5. Thin fruit to one per cluster for premium size.',
    yieldQtlAcre: [120, 160],
    refPrice: 6500,
  },
  {
    id: 'Orange',
    icon: '🍊',
    ideal: {
      N: { lo: 70, hi: 100 },
      P: { lo: 40, hi: 60 },
      K: { lo: 40, hi: 60 },
      temperature: { lo: 18, hi: 30 },
      humidity: { lo: 65, hi: 85 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 90, hi: 180 },
    },
    fertilizer:
      '600:200:200 g NPK per tree per year in 4 splits; quarterly Zn + Mn micronutrient sprays.',
    watering:
      'Ring irrigation every 10 days; drip 40–60 L/tree/day through summer.',
    harvestDays: [1095, 1460],
    growingNote:
      'Trees bear from year 3. Harvest at the right Brix-acid ratio and clip (never pull) fruit so the calyx stays green.',
    yieldQtlAcre: [80, 120],
    refPrice: 3000,
  },
  {
    id: 'Papaya',
    icon: '🍑',
    ideal: {
      N: { lo: 80, hi: 110 },
      P: { lo: 40, hi: 60 },
      K: { lo: 45, hi: 65 },
      temperature: { lo: 24, hi: 32 },
      humidity: { lo: 65, hi: 85 },
      ph: { lo: 6.0, hi: 7.0 },
      rainfall: { lo: 80, hi: 160 },
    },
    fertilizer:
      '200 g N + 150 g P + 200 g K per plant per year in monthly splits; 0.5% zinc at 45 days.',
    watering:
      'Drip 6–8 L/plant twice weekly; never let water stand — papaya roots rot fast.',
    harvestDays: [270, 315],
    growingNote:
      'Rogue any virus-suspect plant immediately; harvest at color-break stage for transport lots.',
    yieldQtlAcre: [200, 300],
    refPrice: 1800,
  },
  {
    id: 'Coconut',
    icon: '🥥',
    ideal: {
      N: { lo: 60, hi: 100 },
      P: { lo: 30, hi: 55 },
      K: { lo: 50, hi: 80 },
      temperature: { lo: 25, hi: 33 },
      humidity: { lo: 75, hi: 95 },
      ph: { lo: 5.5, hi: 7.5 },
      rainfall: { lo: 120, hi: 250 },
    },
    fertilizer:
      '500 g N + 320 g P + 1200 g K + 1 kg magnesium sulfate per palm per year, in two splits under a 1.8 m radius.',
    watering:
      '50–60 L per palm weekly in summer; mulch basins with husk to hold moisture.',
    harvestDays: [2190, 2555],
    growingNote:
      'Palms bear from year 6–7. Pick tender coconut at 7–8 months or dry copra at 11–12 months; irrigate during flowering for better nut set.',
    yieldQtlAcre: [60, 90],
    refPrice: 3500,
  },
  {
    id: 'Jute',
    icon: '🪴',
    ideal: {
      N: { lo: 70, hi: 100 },
      P: { lo: 35, hi: 55 },
      K: { lo: 35, hi: 55 },
      temperature: { lo: 25, hi: 33 },
      humidity: { lo: 75, hi: 95 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 150, hi: 300 },
    },
    fertilizer:
      '60:30:30 NPK kg/ha basal plus 20 kg N top-dress at 30 days.',
    watering:
      'Retting needs standing water — plan the harvest near a canal release or water source.',
    harvestDays: [100, 120],
    growingNote:
      'Cut at the 50% pod stage for best fibre; submerge bundles 15–20 days for retting, then strip and wash.',
    yieldQtlAcre: [12, 18],
    refPrice: 5100,
  },
  {
    id: 'Coffee',
    icon: '☕',
    ideal: {
      N: { lo: 80, hi: 110 },
      P: { lo: 40, hi: 65 },
      K: { lo: 40, hi: 65 },
      temperature: { lo: 18, hi: 26 },
      humidity: { lo: 70, hi: 90 },
      ph: { lo: 5.5, hi: 6.8 },
      rainfall: { lo: 120, hi: 220 },
    },
    fertilizer:
      '45:30:45 NPK kg/ha in two splits, before and after monsoon; lime to hold pH near 6.2.',
    watering:
      'Blossom irrigation in March and a back-off irrigation 3 weeks later synchronize flowering.',
    harvestDays: [1095, 1460],
    growingNote:
      'Bushes bear from year 3–4. Hand-pick ripe cherries in rounds and pulp within 12 hours to protect cup quality.',
    yieldQtlAcre: [4, 8],
    refPrice: 8000,
  },
  {
    id: 'Kidneybeans',
    icon: '🫘',
    ideal: {
      N: { lo: 40, hi: 70 },
      P: { lo: 40, hi: 60 },
      K: { lo: 35, hi: 55 },
      temperature: { lo: 15, hi: 22 },
      humidity: { lo: 55, hi: 75 },
      ph: { lo: 6.0, hi: 7.0 },
      rainfall: { lo: 60, hi: 120 },
    },
    fertilizer:
      '80:60:40 NPK kg/ha basal + 2% urea foliar at flowering.',
    watering:
      'Irrigate at sowing and again at 25 and 55 days; avoid stress during pod fill.',
    harvestDays: [110, 125],
    growingNote:
      'Support climbing types on a trellis; harvest dry pods for rajma grain and dry thoroughly before storage.',
    yieldQtlAcre: [6, 9],
    refPrice: 6000,
  },
  {
    id: 'Pigeonpeas',
    icon: '🫛',
    ideal: {
      N: { lo: 20, hi: 50 },
      P: { lo: 35, hi: 60 },
      K: { lo: 30, hi: 50 },
      temperature: { lo: 22, hi: 30 },
      humidity: { lo: 50, hi: 70 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 60, hi: 130 },
    },
    fertilizer:
      '25:50 NPK kg/ha basal with 20 kg/ha sulphur; no nitrogen top-up when nodulation is healthy.',
    watering:
      'Mostly rainfed; one protective irrigation at pod fill in dry years pays for itself.',
    harvestDays: [150, 180],
    growingNote:
      'Harvest when 80% of pods turn brown; whole-plant drying improves grain fill and seed shine.',
    yieldQtlAcre: [6, 10],
    refPrice: 7000,
  },
  {
    id: 'Mothbeans',
    icon: '🫘',
    ideal: {
      N: { lo: 20, hi: 45 },
      P: { lo: 30, hi: 55 },
      K: { lo: 25, hi: 45 },
      temperature: { lo: 25, hi: 33 },
      humidity: { lo: 35, hi: 55 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 30, hi: 80 },
    },
    fertilizer:
      '20:40 NPK kg/ha basal only — mothbean is highly drought-hardy and needs little else.',
    watering:
      'Purely rainfed in most belts; skip irrigation when the monsoon is normal.',
    harvestDays: [75, 90],
    growingNote:
      'Dust seed before sowing against jassids; harvest before pods shatter to avoid field losses.',
    yieldQtlAcre: [4, 8],
    refPrice: 6000,
  },
  {
    id: 'Mungbean',
    icon: '🫛',
    ideal: {
      N: { lo: 20, hi: 50 },
      P: { lo: 30, hi: 55 },
      K: { lo: 25, hi: 50 },
      temperature: { lo: 25, hi: 32 },
      humidity: { lo: 55, hi: 75 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 60, hi: 110 },
    },
    fertilizer:
      '20:40 NPK kg/ha basal + 1% DAP foliar at flowering.',
    watering:
      'Light irrigation at flowering and pod fill during dry spells; drain fast after heavy rain.',
    harvestDays: [65, 75],
    growingNote:
      'Pick in two rounds for grain crop; thresh promptly to avoid green-stained grain discounts.',
    yieldQtlAcre: [4, 8],
    refPrice: 7700,
  },
  {
    id: 'Blackgram',
    icon: '⚫',
    ideal: {
      N: { lo: 20, hi: 50 },
      P: { lo: 30, hi: 55 },
      K: { lo: 25, hi: 50 },
      temperature: { lo: 24, hi: 32 },
      humidity: { lo: 55, hi: 75 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 60, hi: 120 },
    },
    fertilizer:
      '20:40 NPK kg/ha basal + 2% urea foliar if leaves pale at flowering.',
    watering:
      'One irrigation at flowering is usually enough; avoid excess vegetative growth.',
    harvestDays: [70, 85],
    growingNote:
      'Watch yellow mosaic virus — rogue infected plants early and control the whitefly vector with yellow sticky traps.',
    yieldQtlAcre: [4, 8],
    refPrice: 7400,
  },
  {
    id: 'Lentil',
    icon: '🫘',
    ideal: {
      N: { lo: 20, hi: 45 },
      P: { lo: 35, hi: 60 },
      K: { lo: 25, hi: 45 },
      temperature: { lo: 18, hi: 26 },
      humidity: { lo: 45, hi: 65 },
      ph: { lo: 6.0, hi: 7.5 },
      rainfall: { lo: 40, hi: 100 },
    },
    fertilizer:
      '20:40 NPK kg/ha basal with 25 kg/ha sulphur for plumper grain.',
    watering:
      'One pre-sowing plus one pre-flowering irrigation; excess water causes lodging.',
    harvestDays: [105, 120],
    growingNote:
      'Harvest when pods rattle; scout for rust during cloudy January spells and spray sulfur if it spreads.',
    yieldQtlAcre: [6, 9],
    refPrice: 6400,
  },
];

const DECAY = 0.6;

function paramMatch(value: number, range: Range): number {
  const { lo, hi } = range;
  if (value >= lo && value <= hi) return 100;
  const span = Math.max(hi - lo, 1);
  const dist = value < lo ? lo - value : value - hi;
  return Math.max(0, Math.round(100 * Math.exp((-DECAY * dist) / (span * 0.9)) * 100) / 100);
}

const WEIGHTS: Record<keyof SoilClimate, number> = {
  N: 1.0,
  P: 1.0,
  K: 1.0,
  temperature: 1.2,
  humidity: 1.0,
  ph: 1.2,
  rainfall: 1.2,
};

const PARAM_KEYS = Object.keys(WEIGHTS) as (keyof SoilClimate)[];

export function scoreCrop(input: SoilClimate, crop: CropProfile): CropResult {
  const params: ParamResult[] = PARAM_KEYS.map((key) => {
    const range = crop.ideal[key];
    return {
      key,
      value: input[key],
      lo: range.lo,
      hi: range.hi,
      match: Math.round(paramMatch(input[key], range)),
    };
  });

  const weighted = params.reduce(
    (sum, p) => sum + p.match * WEIGHTS[p.key],
    0
  );
  const weightSum = PARAM_KEYS.reduce((s, k) => s + WEIGHTS[k], 0);
  const score = Math.round(weighted / weightSum);

  const deficit = params.reduce((s, p) => s + ((100 - p.match) * WEIGHTS[p.key]) / weightSum, 0);
  const factors: Factor[] = params
    .map((p) => {
      const w = WEIGHTS[p.key] / weightSum;
      const influence = deficit > 0.01 ? ((100 - p.match) * w) / deficit : (100 - p.match) * w;
      const level: Factor['level'] = influence >= 0.3 ? 'high' : influence >= 0.15 ? 'medium' : 'low';
      return {
        key: p.key,
        influence: Math.round(influence * 100),
        level,
        match: p.match,
      };
    })
    .sort((a, b) => b.influence - a.influence);

  return { id: crop.id, score, params, factors };
}

export function rankCrops(input: SoilClimate): CropResult[] {
  return CROPS.map((c) => scoreCrop(input, c)).sort((a, b) => b.score - a.score);
}

export function getCropProfile(id: string): CropProfile {
  return CROPS.find((c) => c.id === id) ?? CROPS[0];
}

export function allCropProfiles(): CropProfile[] {
  return CROPS;
}

export const QTL_PER_HECTARE = 2.471;

// Local matching fallback: called when the FastAPI service is offline.
export function localPredict(input: SoilClimate): { source: 'local' | 'api'; results: CropResult[] } {
  return { source: 'local', results: rankCrops(input) };
}

export async function remotePredict(input: SoilClimate): Promise<CropResult[] | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    const res = await fetch('https://agrisense-api-w0vs.onrender.com/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        N: input.N,
        P: input.P,
        K: input.K,
        temperature: input.temperature,
        humidity: input.humidity,
        ph: input.ph,
        rainfall: input.rainfall,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = await res.json();
    const localRanked = rankCrops(input);

    // Use FastAPI's top_3 probabilities directly if available
    if (Array.isArray(data?.top_3) && data.top_3.length > 0) {
      const apiResults: CropResult[] = [];
      const usedIds = new Set<string>();

      for (const item of data.top_3) {
        const cropName = String(item?.crop ?? '');
        const match = localRanked.find(
          (r) => r.id.toLowerCase() === cropName.toLowerCase()
        );
        if (match) {
          apiResults.push({
            ...match,
            score: Math.round(Number(item.confidence ?? 0)),
          });
          usedIds.add(match.id);
        }
      }

      if (apiResults.length > 0) {
        const remaining = localRanked.filter((r) => !usedIds.has(r.id));
        return [...apiResults, ...remaining];
      }
    }

    // Fallback if only recommended_crop is returned
    const topId = String(data?.recommended_crop ?? data?.crop ?? data?.prediction ?? '');
    if (!topId) return null;
    const top = localRanked.find((r) => r.id.toLowerCase() === topId.toLowerCase());
    if (!top) return null;
    const topScore =
      data?.confidence != null ? Math.round(Number(data.confidence)) : top.score;
    return [
      { ...top, score: topScore },
      ...localRanked.filter((r) => r.id !== top.id),
    ];
  } catch {
    return null;
  }
}