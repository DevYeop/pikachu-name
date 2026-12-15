import type { Nutrients } from './nutrition';

export const MEAL_TYPES = ['아침', '점심', '저녁', '간식', '기타'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

export type AnalyzedItem = {
  name: string;
  amount: number;
  unit: string | null;
  grams: number | null;
  mealType: MealType;
  nutrients: Nutrients;
  source: 'db' | 'ai' | 'unknown';
};

export type Entry = AnalyzedItem & {
  id: string;
  date: string; // YYYY-MM-DD (KST)
  createdAt: string;
};

export type Goals = Nutrients;

export const DEFAULT_GOALS: Goals = {
  kcal: 2200, protein: 160, carb: 255, fat: 60, sugar: 50, sodium: 2000, fiber: 25,
};
