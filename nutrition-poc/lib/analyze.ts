import { EMPTY, findFood, nutrientsFor, toGrams, type Nutrients } from './nutrition';
import { MEAL_TYPES, type AnalyzedItem, type MealType } from './types';

type RawItem = {
  name: string;
  amount: number;
  unit: string | null;
  mealType: MealType;
  estimate: Nutrients | null;
};

const KOREAN_NUM: Record<string, number> = {
  한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10,
};
const UNIT_RE = 'kg|g|개|공기|접시|숟가락|인분|스쿱';

export function detectMeal(text: string): MealType | null {
  for (const m of MEAL_TYPES) {
    if (m !== '기타' && text.includes(m)) return m;
  }
  return null;
}

// 규칙 기반 파서: LLM 키가 없을 때 쓰는 폴백.
export function ruleParse(text: string): RawItem[] {
  const defaultMeal = detectMeal(text) ?? '기타';
  const cleaned = text
    .replace(/먹었어요?|먹었다|먹었습니다|먹었음|먹었고|먹음/g, ' ')
    .replace(/(아침|점심|저녁|간식|야식)(에|으로)?/g, ' ');

  const segments = cleaned
    .split(/,|，|\.|\s*(?:와|과|그리고|및|하고|랑|이랑)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const items: RawItem[] = [];
  for (const seg of segments) {
    let amount = 1;
    let unit: string | null = null;
    const num = seg.match(new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(${UNIT_RE})?`));
    if (num) {
      amount = parseFloat(num[1]);
      unit = num[2] ?? null;
    } else {
      const word = seg.match(new RegExp(`(${Object.keys(KOREAN_NUM).join('|')})\\s*(${UNIT_RE})`));
      if (word) {
        amount = KOREAN_NUM[word[1]];
        unit = word[2];
      }
    }
    const food = findFood(seg);
    const name = food
      ? food.name
      : seg.replace(new RegExp(`\\d+(?:\\.\\d+)?\\s*(${UNIT_RE})?|(${Object.keys(KOREAN_NUM).join('|')})\\s*(${UNIT_RE})`, 'g'), '').trim() || seg;
    items.push({ name, amount, unit, mealType: detectMeal(seg) ?? defaultMeal, estimate: null });
  }
  return items;
}

async function llmParse(text: string, apiKey: string): Promise<RawItem[]> {
  const system = [
    '너는 식단 기록 파서다. 사용자의 자연어 입력에서 음식 항목을 추출해 JSON만 출력한다.',
    '형식: {"items":[{"name":string,"amount":number,"unit":string|null,"mealType":"아침"|"점심"|"저녁"|"간식"|"기타","estimate":null|{"kcal":number,"protein":number,"carb":number,"fat":number,"sugar":number,"sodium":number,"fiber":number}}]}',
    '- unit은 g, kg, 개, 공기, 접시, 숟가락, 인분, 스쿱 중 하나 또는 null. "한 공기"는 amount 1, unit "공기".',
    '- estimate는 입력된 amount만큼 먹었을 때의 영양소 추정치(sodium은 mg). 흔한 식품이라도 확신이 없으면 null.',
    '- 설명 없이 JSON만 출력한다.',
  ].join('\n');

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5',
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: text }],
    }),
  });
  if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);

  const data = await res.json();
  const raw = (data.content as { type: string; text?: string }[])
    .filter((b) => b.type === 'text')
    .map((b) => b.text ?? '')
    .join('')
    .replace(/^```(?:json)?|```$/g, '')
    .trim();
  const parsed = JSON.parse(raw) as { items: RawItem[] };
  return parsed.items.map((it) => ({
    name: String(it.name),
    amount: Number(it.amount) || 1,
    unit: it.unit ?? null,
    mealType: (MEAL_TYPES as readonly string[]).includes(it.mealType) ? it.mealType : '기타',
    estimate: it.estimate ?? null,
  }));
}

function toAnalyzed(r: RawItem): AnalyzedItem {
  const food = findFood(r.name);
  if (food) {
    const grams = toGrams(r.amount, r.unit, food);
    if (grams !== null) {
      return {
        name: food.name,
        amount: r.amount,
        unit: r.unit ?? food.defaultUnit,
        grams,
        mealType: r.mealType,
        nutrients: nutrientsFor(food, grams),
        source: 'db',
      };
    }
  }
  if (r.estimate) {
    return { name: r.name, amount: r.amount, unit: r.unit, grams: null, mealType: r.mealType, nutrients: r.estimate, source: 'ai' };
  }
  return { name: r.name, amount: r.amount, unit: r.unit, grams: null, mealType: r.mealType, nutrients: { ...EMPTY }, source: 'unknown' };
}

export async function analyzeText(text: string): Promise<AnalyzedItem[]> {
  const key = process.env.ANTHROPIC_API_KEY;
  let raw: RawItem[];
  if (key) {
    try {
      raw = await llmParse(text, key);
    } catch {
      raw = ruleParse(text);
    }
  } else {
    raw = ruleParse(text);
  }
  return raw.map(toAnalyzed);
}
