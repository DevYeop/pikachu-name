export type Nutrients = {
  kcal: number;
  protein: number; // g
  carb: number; // g
  fat: number; // g
  sugar: number; // g
  sodium: number; // mg
  fiber: number; // g
};

export const NUTRIENT_KEYS: (keyof Nutrients)[] = [
  'kcal', 'protein', 'carb', 'fat', 'sugar', 'sodium', 'fiber',
];

export const NUTRIENT_LABEL: Record<keyof Nutrients, string> = {
  kcal: '칼로리', protein: '단백질', carb: '탄수화물', fat: '지방',
  sugar: '당류', sodium: '나트륨', fiber: '식이섬유',
};

export const NUTRIENT_UNIT: Record<keyof Nutrients, string> = {
  kcal: 'kcal', protein: 'g', carb: 'g', fat: 'g', sugar: 'g', sodium: 'mg', fiber: 'g',
};

export const EMPTY: Nutrients = {
  kcal: 0, protein: 0, carb: 0, fat: 0, sugar: 0, sodium: 0, fiber: 0,
};

export type FoodDef = {
  name: string;
  aliases: string[];
  per100g: Nutrients;
  units: Record<string, number>; // 단위 이름 -> 그램
  defaultUnit: string; // 단위 없이 입력됐을 때 사용
};

// PoC용 임시 값. 실제 서비스에서는 공공 식품영양성분 DB 조회로 교체한다.
export const FOODS: FoodDef[] = [
  {
    name: '계란', aliases: ['계란', '달걀'],
    per100g: { kcal: 143, protein: 12.6, carb: 0.7, fat: 9.5, sugar: 0.4, sodium: 140, fiber: 0 },
    units: { 개: 50 }, defaultUnit: '개',
  },
  {
    name: '현미밥', aliases: ['현미밥'],
    per100g: { kcal: 150, protein: 2.6, carb: 32, fat: 1, sugar: 0.4, sodium: 5, fiber: 1.6 },
    units: { 공기: 210, 접시: 250, 숟가락: 15 }, defaultUnit: '공기',
  },
  {
    name: '쌀밥', aliases: ['쌀밥', '흰밥'],
    per100g: { kcal: 130, protein: 2.4, carb: 28.6, fat: 0.3, sugar: 0, sodium: 1, fiber: 0.3 },
    units: { 공기: 210, 접시: 250, 숟가락: 15 }, defaultUnit: '공기',
  },
  {
    name: '닭가슴살', aliases: ['닭가슴살'],
    per100g: { kcal: 133, protein: 30, carb: 0, fat: 1.1, sugar: 0, sodium: 60, fiber: 0 },
    units: {}, defaultUnit: 'g',
  },
  {
    name: '제육볶음', aliases: ['제육볶음', '제육'],
    per100g: { kcal: 200, protein: 14, carb: 8, fat: 13, sugar: 4, sodium: 600, fiber: 1 },
    units: { 접시: 300, 인분: 300 }, defaultUnit: '인분',
  },
  {
    name: '바나나', aliases: ['바나나'],
    per100g: { kcal: 89, protein: 1.1, carb: 23, fat: 0.3, sugar: 12, sodium: 1, fiber: 2.6 },
    units: { 개: 110 }, defaultUnit: '개',
  },
  {
    name: '프로틴 쉐이크', aliases: ['프로틴 쉐이크', '프로틴쉐이크', '쉐이크'],
    per100g: { kcal: 400, protein: 80, carb: 8, fat: 4, sugar: 5, sodium: 300, fiber: 1 },
    units: { 스쿱: 30 }, defaultUnit: '스쿱',
  },
];

export function findFood(text: string): FoodDef | undefined {
  let best: { food: FoodDef; len: number } | undefined;
  for (const food of FOODS) {
    for (const alias of food.aliases) {
      if (text.includes(alias) && (!best || alias.length > best.len)) {
        best = { food, len: alias.length };
      }
    }
  }
  return best?.food;
}

export function toGrams(amount: number, unit: string | null, food: FoodDef): number | null {
  const u = unit ?? food.defaultUnit;
  if (u === 'g') return amount;
  if (u === 'kg') return amount * 1000;
  const g = food.units[u];
  return g === undefined ? null : amount * g;
}

export function round1(x: number): number {
  return Math.round(x * 10) / 10;
}

export function scale(n: Nutrients, factor: number): Nutrients {
  const out = { ...EMPTY };
  for (const k of NUTRIENT_KEYS) out[k] = round1(n[k] * factor);
  return out;
}

export function nutrientsFor(food: FoodDef, grams: number): Nutrients {
  return scale(food.per100g, grams / 100);
}

export function sumNutrients(list: Nutrients[]): Nutrients {
  const out = { ...EMPTY };
  for (const n of list) for (const k of NUTRIENT_KEYS) out[k] = round1(out[k] + n[k]);
  return out;
}
