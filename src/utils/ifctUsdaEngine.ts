import type { FoodCategory, FoodItem } from '../types/api';

export const NUTRITION_SOURCE = {
  IFCT: 'IFCT',
  USDA: 'USDA',
  CUSTOM: 'CUSTOM',
} as const;

export type PortionUnit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'cup'
  | 'bowl'
  | 'piece'
  | 'slice'
  | 'plate'
  | 'scoop'
  | 'serving'
  | '';

interface CatalogEntry {
  id: string;
  name: string;
  aliases: string[];
  source: string;
  category: FoodCategory;
  defaultServingWeightG: number;
  defaultServingLabel: string;
  caloriesPer100: number;
  proteinPer100: number;
  carbsPer100: number;
  fatPer100: number;
  pieceWeightG?: number;
  cupWeightG?: number;
  bowlWeightG?: number;
  scoopWeightG?: number;
  isLiquidMl?: boolean;
}

const SPELLING_ALIASES: Record<string, string> = {
  idly: 'idli',
  idlys: 'idli',
  idlis: 'idli',
  chapathi: 'chapati',
  chapathis: 'chapati',
  chappati: 'chapati',
  chappathi: 'chapati',
  chappatis: 'chapati',
  chapatis: 'chapati',
  rotti: 'roti',
  rotis: 'roti',
  phulkas: 'phulka',
  dosai: 'dosa',
  thosai: 'dosa',
  dosas: 'dosa',
  sambhar: 'sambar',
  daal: 'dal',
  dhal: 'dal',
  dahl: 'dal',
  biriyani: 'biryani',
  briyani: 'biryani',
  panner: 'paneer',
  panir: 'paneer',
  parotta: 'paratha',
  parota: 'paratha',
  parathas: 'paratha',
  dahi: 'curd',
  thayir: 'curd',
  yoghurt: 'yogurt',
  uppuma: 'upma',
  aval: 'poha',
  avalakki: 'poha',
  vadai: 'vada',
  vadas: 'vada',
  medhu: 'medu',
  chhole: 'chole',
  anda: 'egg',
  eggs: 'egg',
  whites: 'white',
  chawal: 'rice',
  chaval: 'rice',
  sadam: 'rice',
  badam: 'almonds',
  almond: 'almonds',
  bananas: 'banana',
  apples: 'apple',
  soya: 'soy',
  chaas: 'buttermilk',
  katori: 'bowl',
};

const UNIT_MAP: Record<string, PortionUnit> = {
  g: 'g',
  gm: 'g',
  gms: 'g',
  gram: 'g',
  grams: 'g',
  kg: 'kg',
  kilo: 'kg',
  kilos: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  l: 'l',
  liter: 'l',
  liters: 'l',
  cup: 'cup',
  cups: 'cup',
  bowl: 'bowl',
  bowls: 'bowl',
  katori: 'bowl',
  katoris: 'bowl',
  piece: 'piece',
  pieces: 'piece',
  pc: 'piece',
  pcs: 'piece',
  slice: 'slice',
  slices: 'slice',
  plate: 'plate',
  plates: 'plate',
  scoop: 'scoop',
  scoops: 'scoop',
  serving: 'serving',
  servings: 'serving',
};

const CATALOG: CatalogEntry[] = [
  {
    id: 'f10',
    name: 'Idli (Steamed Rice Cake)',
    aliases: ['idli', 'steamed idli', 'plain idli'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 60,
    defaultServingLabel: '1 piece (60g)',
    caloriesPer100: 145,
    proteinPer100: 4.8,
    carbsPer100: 29.5,
    fatPer100: 0.7,
    pieceWeightG: 60,
  },
  {
    id: 'ifct_idli_sambar',
    name: 'Idli with Sambar',
    aliases: ['idli sambar', 'idli with sambar', 'idli chutney'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 120,
    defaultServingLabel: '2 pieces + sambar (120g)',
    caloriesPer100: 150,
    proteinPer100: 5.4,
    carbsPer100: 30,
    fatPer100: 1,
    pieceWeightG: 60,
  },
  {
    id: 'f2',
    name: 'Chapati / Roti (Whole Wheat Flatbread)',
    aliases: ['chapati', 'roti', 'phulka', 'wheat roti', 'whole wheat chapati'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 35,
    defaultServingLabel: '1 piece (35g)',
    caloriesPer100: 280,
    proteinPer100: 9.3,
    carbsPer100: 53.3,
    fatPer100: 4,
    pieceWeightG: 35,
  },
  {
    id: 'f9',
    name: 'Masala Dosa',
    aliases: ['masala dosa', 'dosa', 'rava dosa'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 dosa (150g)',
    caloriesPer100: 213,
    proteinPer100: 4,
    carbsPer100: 32,
    fatPer100: 7.3,
    pieceWeightG: 150,
  },
  {
    id: 'f1',
    name: 'Paneer / Cottage Cheese',
    aliases: ['paneer', 'paneer tikka', 'grilled paneer', 'cottage cheese', 'palak paneer'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 100,
    defaultServingLabel: '100g',
    caloriesPer100: 265,
    proteinPer100: 18,
    carbsPer100: 3,
    fatPer100: 20,
    bowlWeightG: 150,
  },
  {
    id: 'f5',
    name: 'Dal Tadka (Cooked Yellow Lentils)',
    aliases: ['dal', 'dal tadka', 'dal fry', 'yellow dal', 'toor dal', 'moong dal', 'lentils'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 bowl (150g)',
    caloriesPer100: 105,
    proteinPer100: 6,
    carbsPer100: 16,
    fatPer100: 2.3,
    cupWeightG: 180,
    bowlWeightG: 150,
  },
  {
    id: 'ifct_sambar',
    name: 'Sambar (South Indian Lentil Stew)',
    aliases: ['sambar'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 bowl (150g)',
    caloriesPer100: 68,
    proteinPer100: 3.2,
    carbsPer100: 10.5,
    fatPer100: 1.5,
    cupWeightG: 180,
    bowlWeightG: 150,
  },
  {
    id: 'f6',
    name: 'Steamed Basmati Rice',
    aliases: ['rice', 'cooked rice', 'white rice', 'steamed rice', 'basmati rice', 'brown rice'],
    source: 'IFCT',
    category: 'VEGAN',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 cup (150g)',
    caloriesPer100: 130,
    proteinPer100: 2.7,
    carbsPer100: 28,
    fatPer100: 0.3,
    cupWeightG: 150,
    bowlWeightG: 160,
  },
  {
    id: 'ifct_poha',
    name: 'Poha (Flattened Rice)',
    aliases: ['poha', 'kanda poha', 'vegetable poha'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 bowl (150g)',
    caloriesPer100: 145,
    proteinPer100: 3,
    carbsPer100: 26.5,
    fatPer100: 2.8,
    bowlWeightG: 150,
  },
  {
    id: 'ifct_upma',
    name: 'Rava Upma',
    aliases: ['upma', 'rava upma'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 bowl (150g)',
    caloriesPer100: 132,
    proteinPer100: 3.2,
    carbsPer100: 21.5,
    fatPer100: 3.6,
    bowlWeightG: 150,
  },
  {
    id: 'ifct_curd',
    name: 'Curd / Dahi (Fresh Plain Yogurt)',
    aliases: ['curd', 'plain curd', 'homemade curd'],
    source: 'IFCT',
    category: 'VEG',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 cup (150g)',
    caloriesPer100: 60,
    proteinPer100: 3.5,
    carbsPer100: 4.7,
    fatPer100: 3.1,
    cupWeightG: 150,
    bowlWeightG: 150,
  },
  {
    id: 'f12',
    name: 'Chana Masala (Chickpea Curry)',
    aliases: ['chana', 'chana masala', 'chole', 'chickpea curry'],
    source: 'IFCT',
    category: 'VEGAN',
    defaultServingWeightG: 150,
    defaultServingLabel: '1 bowl (150g)',
    caloriesPer100: 140,
    proteinPer100: 6,
    carbsPer100: 21.3,
    fatPer100: 3.3,
    bowlWeightG: 150,
  },
  {
    id: 'usda_chicken_breast',
    name: 'Chicken Breast (Grilled / Boiled)',
    aliases: ['chicken', 'chicken breast', 'grilled chicken', 'boiled chicken'],
    source: 'USDA',
    category: 'NON_VEG',
    defaultServingWeightG: 150,
    defaultServingLabel: '150g serving',
    caloriesPer100: 165,
    proteinPer100: 31,
    carbsPer100: 0,
    fatPer100: 3.6,
  },
  {
    id: 'usda_egg',
    name: 'Whole Egg (Boiled)',
    aliases: ['egg', 'boiled egg', 'whole egg'],
    source: 'USDA',
    category: 'EGG',
    defaultServingWeightG: 50,
    defaultServingLabel: '1 egg (50g)',
    caloriesPer100: 155,
    proteinPer100: 12.6,
    carbsPer100: 1.2,
    fatPer100: 10.6,
    pieceWeightG: 50,
  },
  {
    id: 'usda_egg_white',
    name: 'Egg White (Boiled / Cooked)',
    aliases: ['egg white', 'boiled egg white'],
    source: 'USDA',
    category: 'EGG',
    defaultServingWeightG: 33,
    defaultServingLabel: '1 white (33g)',
    caloriesPer100: 52,
    proteinPer100: 11,
    carbsPer100: 0.7,
    fatPer100: 0.2,
    pieceWeightG: 33,
  },
  {
    id: 'f8',
    name: 'Whey Protein Scoop in Water',
    aliases: ['whey', 'whey protein', 'protein shake'],
    source: 'USDA',
    category: 'VEG',
    defaultServingWeightG: 30,
    defaultServingLabel: '1 scoop (30g)',
    caloriesPer100: 400,
    proteinPer100: 80,
    carbsPer100: 10,
    fatPer100: 5,
    scoopWeightG: 30,
  },
  {
    id: 'f7',
    name: 'Greek Yogurt (Hung Curd)',
    aliases: ['greek yogurt', 'hung curd', 'yogurt'],
    source: 'USDA',
    category: 'VEG',
    defaultServingWeightG: 100,
    defaultServingLabel: '100g',
    caloriesPer100: 95,
    proteinPer100: 10,
    carbsPer100: 4.5,
    fatPer100: 4,
    cupWeightG: 150,
    bowlWeightG: 150,
  },
  {
    id: 'usda_oats',
    name: 'Rolled Oats / Oatmeal',
    aliases: ['oats', 'oatmeal', 'rolled oats'],
    source: 'USDA',
    category: 'VEGAN',
    defaultServingWeightG: 40,
    defaultServingLabel: '1 serving (40g dry)',
    caloriesPer100: 389,
    proteinPer100: 13.7,
    carbsPer100: 66.3,
    fatPer100: 6.9,
    cupWeightG: 80,
    bowlWeightG: 50,
  },
  {
    id: 'usda_banana',
    name: 'Banana (Fresh)',
    aliases: ['banana'],
    source: 'USDA',
    category: 'VEGAN',
    defaultServingWeightG: 118,
    defaultServingLabel: '1 medium (118g)',
    caloriesPer100: 89,
    proteinPer100: 1.1,
    carbsPer100: 22.8,
    fatPer100: 0.3,
    pieceWeightG: 118,
  },
  {
    id: 'usda_milk',
    name: 'Milk (Whole / Toned)',
    aliases: ['milk', 'toned milk', 'skim milk'],
    source: 'USDA',
    category: 'VEG',
    defaultServingWeightG: 250,
    defaultServingLabel: '1 glass (250ml)',
    caloriesPer100: 58,
    proteinPer100: 3.2,
    carbsPer100: 4.8,
    fatPer100: 3,
    cupWeightG: 240,
    isLiquidMl: true,
  },
];

const round1 = (v: number) => (Number.isFinite(v) ? Math.round(v * 10) / 10 : 0);

export function normalizeFoodText(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .filter(Boolean)
    .map((tok) => SPELLING_ALIASES[tok] ?? tok)
    .join(' ');
}

export interface ParsedFoodQuery {
  quantity: number;
  unit: PortionUnit;
  rawUnitToken: string;
  foodNameRaw: string;
  normalizedFoodName: string;
  normalizedTokens: string[];
}

export function parseFoodQuery(rawInput: string): ParsedFoodQuery {
  const cleaned = rawInput
    .replace(/[^a-zA-Z0-9.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) {
    return {
      quantity: 1,
      unit: '',
      rawUnitToken: '',
      foodNameRaw: '',
      normalizedFoodName: '',
      normalizedTokens: [],
    };
  }

  let quantity = 1;
  let unit: PortionUnit = '';
  let rawUnitToken = '';
  let foodNameRaw = cleaned;

  const prefixMatch = cleaned.match(/^\s*(\d+(?:\.\d+)?)\s*(?:([a-zA-Z]+)\s+(?:of\s+)?(.+)|(.+))$/);
  const suffixMatch = cleaned.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*([a-zA-Z]*)$/);

  if (prefixMatch) {
    const qtyCandidate = parseFloat(prefixMatch[1]);
    const maybeUnit = (prefixMatch[2] || '').toLowerCase();
    const restAfterUnit = (prefixMatch[3] || '').trim();
    const directRest = (prefixMatch[4] || '').trim();

    const chosenFood =
      maybeUnit && restAfterUnit
        ? UNIT_MAP[maybeUnit]
          ? ((unit = UNIT_MAP[maybeUnit]), (rawUnitToken = maybeUnit), restAfterUnit)
          : `${maybeUnit} ${restAfterUnit}`.trim()
        : directRest;

    if (chosenFood) {
      foodNameRaw = chosenFood;
      quantity = Number.isFinite(qtyCandidate) && qtyCandidate > 0 ? qtyCandidate : 1;
    }
  } else if (suffixMatch) {
    const head = (suffixMatch[1] || '').trim();
    const qtyCandidate = parseFloat(suffixMatch[2]);
    const maybeUnit = (suffixMatch[3] || '').toLowerCase();
    if (head && (!maybeUnit || UNIT_MAP[maybeUnit])) {
      quantity = Number.isFinite(qtyCandidate) && qtyCandidate > 0 ? qtyCandidate : 1;
      unit = UNIT_MAP[maybeUnit] ?? '';
      rawUnitToken = maybeUnit;
      foodNameRaw = head;
    }
  }

  const safeQty = Math.min(5000, Math.max(0.05, quantity));
  const normalizedFoodName = normalizeFoodText(foodNameRaw);
  const normalizedTokens = normalizedFoodName.split(' ').filter(Boolean);

  return { quantity: safeQty, unit, rawUnitToken, foodNameRaw, normalizedFoodName, normalizedTokens };
}

export function inferFoodSource(name: string, isCustom?: boolean, explicitSource?: string | null): string {
  const exp = (explicitSource || '').trim().toUpperCase();
  if (exp === 'IFCT' || exp === 'USDA' || exp === 'CUSTOM') return exp;
  if (isCustom) return 'CUSTOM';
  const norm = normalizeFoodText(name);
  const exact = CATALOG.find(
    (c) => normalizeFoodText(c.name) === norm || c.aliases.some((a) => normalizeFoodText(a) === norm)
  );
  if (exact) return exact.source;
  const ifctLike = CATALOG.some(
    (c) =>
      c.source === 'IFCT' &&
      (normalizeFoodText(c.name).includes(norm) || c.aliases.some((a) => norm.includes(normalizeFoodText(a))))
  );
  return ifctLike ? 'IFCT' : 'USDA';
}

export function defaultCatalogFoodItems(): FoodItem[] {
  return CATALOG.map((c) => {
    const scale = c.defaultServingWeightG / 100;
    return {
      id: c.id,
      name: c.name,
      category: c.category,
      servingSizeAmount: c.defaultServingWeightG,
      servingUnit: c.defaultServingLabel,
      calories: Math.round(c.caloriesPer100 * scale),
      proteinGrams: round1(c.proteinPer100 * scale),
      carbsGrams: round1(c.carbsPer100 * scale),
      fatGrams: round1(c.fatPer100 * scale),
      isCustom: false,
      source: c.source,
    };
  });
}

export function mergeWithDefaultCatalog(remoteOrSaved: FoodItem[]): FoodItem[] {
  const merged = new Map<string, FoodItem>();
  for (const item of defaultCatalogFoodItems()) {
    merged.set(normalizeFoodText(item.name), item);
  }
  for (const item of remoteOrSaved) {
    merged.set(normalizeFoodText(item.name), {
      ...item,
      source: inferFoodSource(item.name, item.isCustom, item.source),
    });
  }
  return Array.from(merged.values());
}

export interface ScaledFoodMatch {
  foodItem: FoodItem;
  source: string;
  servingMultiplier: number;
  portionWeightGrams: number;
  portionSummary: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  score: number;
}

function parseReferenceGrams(food: FoodItem): number {
  const match = food.servingUnit.match(/(\d+(?:\.\d+)?)\s*(g|gm|ml)\b/i);
  if (match) {
    const parsed = parseFloat(match[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return Number.isFinite(food.servingSizeAmount) && food.servingSizeAmount > 0 ? food.servingSizeAmount : 100;
}

export function scaleFoodForQuery(food: FoodItem, parsed: ParsedFoodQuery): Omit<ScaledFoodMatch, 'score'> {
  const entry = CATALOG.find(
    (c) => c.id === food.id || normalizeFoodText(c.name) === normalizeFoodText(food.name)
  );
  const refWeight = entry ? entry.defaultServingWeightG : parseReferenceGrams(food);
  const safeRef = Number.isFinite(refWeight) && refWeight > 0 ? refWeight : 100;

  let weight = parsed.quantity * safeRef;
  if (parsed.unit === 'g' || parsed.unit === 'ml') weight = parsed.quantity;
  else if (parsed.unit === 'kg' || parsed.unit === 'l') weight = parsed.quantity * 1000;
  else if (parsed.unit === 'cup') weight = parsed.quantity * (entry?.cupWeightG ?? 160);
  else if (parsed.unit === 'bowl') weight = parsed.quantity * (entry?.bowlWeightG ?? 150);
  else if (parsed.unit === 'plate') weight = parsed.quantity * 280;
  else if (parsed.unit === 'piece' || parsed.unit === 'slice')
    weight = parsed.quantity * (entry?.pieceWeightG ?? safeRef);
  else if (parsed.unit === 'scoop') weight = parsed.quantity * (entry?.scoopWeightG ?? safeRef);

  weight = Math.max(1, weight);
  const multiplier = Math.min(100, Math.max(0.05, weight / safeRef));
  const src = inferFoodSource(food.name, food.isCustom, food.source);

  const cal = Math.round((Number.isFinite(food.calories) ? Math.max(0, food.calories) : 0) * multiplier);
  const prot = round1((Number.isFinite(food.proteinGrams) ? Math.max(0, food.proteinGrams) : 0) * multiplier);
  const carbs = round1((Number.isFinite(food.carbsGrams) ? Math.max(0, food.carbsGrams) : 0) * multiplier);
  const fat = round1((Number.isFinite(food.fatGrams) ? Math.max(0, food.fatGrams) : 0) * multiplier);

  let portionSummary = food.servingUnit;
  if (parsed.unit === 'g' || parsed.unit === 'kg') portionSummary = `${Math.round(weight)}g`;
  else if (parsed.unit === 'ml' || parsed.unit === 'l') portionSummary = `${Math.round(weight)}ml`;
  else if (parsed.quantity !== 1 || parsed.unit !== '') {
    const qtyLabel = parsed.quantity % 1 === 0 ? String(parsed.quantity) : parsed.quantity.toFixed(1);
    portionSummary = `${qtyLabel} ${parsed.unit || 'serving'} (${Math.round(weight)}g)`;
  }

  return {
    foodItem: { ...food, source: src },
    source: src,
    servingMultiplier: round1(multiplier),
    portionWeightGrams: weight,
    portionSummary,
    calories: cal,
    proteinGrams: prot,
    carbsGrams: carbs,
    fatGrams: fat,
  };
}

export function searchAndRankFoods(rawQuery: string, foods: FoodItem[]): ScaledFoodMatch[] {
  const parsed = parseFoodQuery(rawQuery);
  const q = parsed.normalizedFoodName;

  const ranked = foods
    .map((food): ScaledFoodMatch => {
      const entry = CATALOG.find(
        (c) => c.id === food.id || normalizeFoodText(c.name) === normalizeFoodText(food.name)
      );
      const src = inferFoodSource(food.name, food.isCustom, food.source);
      const normName = normalizeFoodText(food.name);
      const aliases = (entry?.aliases ?? []).map((a) => normalizeFoodText(a));
      const bonus = food.isCustom ? 35 : src === 'IFCT' ? 90 : 15;

      let score = 0;
      if (!q) {
        score = 1 + bonus;
      } else if (normName === q || aliases.includes(q)) {
        score = 1000 + bonus;
      } else if (normName.startsWith(`${q} `) || aliases.some((a) => a.startsWith(`${q} `))) {
        score = 780 + bonus;
      } else {
        const candTokens = new Set([...normName.split(' '), ...aliases.flatMap((a) => a.split(' '))]);
        const tokens = parsed.normalizedTokens;
        if (tokens.length > 0 && tokens.every((qt) => [...candTokens].some((ct) => ct === qt || ct.startsWith(qt)))) {
          score = 560 + tokens.length * 20 + bonus;
        } else {
          const overlap = tokens.filter(
            (qt) => qt.length >= 2 && [...candTokens].some((ct) => ct.includes(qt) || qt.includes(ct))
          ).length;
          if (overlap > 0 || normName.includes(q)) {
            score = 220 + overlap * 55 + bonus;
          }
        }
      }

      const scaled = scaleFoodForQuery(food, parsed);
      return { ...scaled, score };
    })
    .filter((m) => !q || m.score > 0);

  ranked.sort((a, b) => b.score - a.score || a.foodItem.name.localeCompare(b.foodItem.name));
  return ranked;
}
