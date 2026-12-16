import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { findFood, nutrientsFor } from './nutrition';
import { DEFAULT_GOALS, type AnalyzedItem, type Entry, type Goals, type MealType } from './types';

type DB = { entries: Entry[]; goals: Goals };

// Vercel 서버리스 환경은 /tmp 외에는 쓰기가 막혀 있다. 그래서 Vercel에서는 /tmp에 저장한다.
// /tmp는 인스턴스가 바뀌면 비워지므로 Vercel 배포본의 기록은 오래 유지되지 않는다(PoC 한계).
const DATA_DIR = process.env.VERCEL ? path.join('/tmp', 'nutrition-poc') : path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'store.json');

function read(): DB {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8')) as DB;
  } catch {
    return { entries: [], goals: { ...DEFAULT_GOALS } };
  }
}

function write(db: DB): void {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
}

export function entriesInRange(from: string, to: string): Entry[] {
  return read().entries.filter((e) => e.date >= from && e.date <= to);
}

export function addEntries(date: string, items: AnalyzedItem[]): Entry[] {
  const db = read();
  const now = new Date().toISOString();
  const created = items.map((it) => ({ ...it, id: crypto.randomUUID(), date, createdAt: now }));
  db.entries.push(...created);
  write(db);
  return created;
}

export type EntryPatch = { grams?: number; mealType?: MealType };

// 반환값이 null이면 항목이 없는 것이다. 그램 수정은 DB 식품에만 허용한다.
export function updateEntry(id: string, patch: EntryPatch): Entry | null | 'not_editable' {
  const db = read();
  const entry = db.entries.find((e) => e.id === id);
  if (!entry) return null;
  if (patch.mealType) entry.mealType = patch.mealType;
  if (patch.grams !== undefined) {
    const food = entry.source === 'db' ? findFood(entry.name) : undefined;
    if (!food) return 'not_editable';
    entry.grams = patch.grams;
    entry.amount = patch.grams;
    entry.unit = 'g';
    entry.nutrients = nutrientsFor(food, patch.grams);
  }
  write(db);
  return entry;
}

export function deleteEntry(id: string): boolean {
  const db = read();
  const before = db.entries.length;
  db.entries = db.entries.filter((e) => e.id !== id);
  write(db);
  return db.entries.length !== before;
}

export function getGoals(): Goals {
  return read().goals;
}

export function setGoals(goals: Goals): Goals {
  const db = read();
  db.goals = goals;
  write(db);
  return goals;
}
