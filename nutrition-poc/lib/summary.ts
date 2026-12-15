import { NUTRIENT_KEYS, NUTRIENT_LABEL, NUTRIENT_UNIT, sumNutrients, type Nutrients } from './nutrition';
import { entriesInRange } from './store';
import type { Entry, Goals } from './types';

export function todayKST(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
}

export function shiftDate(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type SummaryRow = {
  key: keyof Nutrients;
  label: string;
  unit: string;
  total: number;
  goal: number;
  pct: number;
  remaining: number;
};

export function dailySummary(date: string, goals: Goals) {
  const entries: Entry[] = entriesInRange(date, date);
  const total = sumNutrients(entries.map((e) => e.nutrients));
  const rows: SummaryRow[] = NUTRIENT_KEYS.map((k) => {
    const goal = goals[k];
    return {
      key: k,
      label: NUTRIENT_LABEL[k],
      unit: NUTRIENT_UNIT[k],
      total: total[k],
      goal,
      pct: goal > 0 ? Math.round((total[k] / goal) * 100) : 0,
      remaining: Math.max(0, Math.round((goal - total[k]) * 10) / 10),
    };
  });
  return { date, rows, entries };
}

// 최근 7일(끝 날짜 포함) 칼로리 추이
export function kcalTrend(endDate: string) {
  const from = shiftDate(endDate, -6);
  const entries = entriesInRange(from, endDate);
  return Array.from({ length: 7 }, (_, i) => {
    const date = shiftDate(from, i);
    const kcal = entries.filter((e) => e.date === date).reduce((s, e) => s + e.nutrients.kcal, 0);
    return { date: date.slice(5), kcal: Math.round(kcal) };
  });
}
