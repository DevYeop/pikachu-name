import { NextResponse } from 'next/server';
import { getGoals, setGoals } from '@/lib/store';
import { NUTRIENT_KEYS } from '@/lib/nutrition';
import type { Goals } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ goals: getGoals() });
}

export async function PUT(req: Request) {
  const body = (await req.json()) as Partial<Goals>;
  const goals = { ...getGoals() };
  for (const k of NUTRIENT_KEYS) {
    const v = Number(body[k]);
    if (!Number.isFinite(v) || v < 0) {
      return NextResponse.json({ error: `${k} 값이 올바르지 않습니다.` }, { status: 400 });
    }
    goals[k] = v;
  }
  return NextResponse.json({ goals: setGoals(goals) });
}
