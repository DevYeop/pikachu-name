import { NextResponse } from 'next/server';
import { getGoals } from '@/lib/store';
import { dailySummary, kcalTrend, todayKST } from '@/lib/summary';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get('date') ?? todayKST();
  const goals = getGoals();
  return NextResponse.json({
    ...dailySummary(date, goals),
    goals,
    trend: kcalTrend(date),
  });
}
