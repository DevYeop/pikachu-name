import { NextResponse } from 'next/server';
import { addEntries, entriesInRange } from '@/lib/store';
import { todayKST } from '@/lib/summary';
import type { AnalyzedItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get('date') ?? todayKST();
  return NextResponse.json({ entries: entriesInRange(date, date) });
}

export async function POST(req: Request) {
  const body = (await req.json()) as { date?: string; items?: AnalyzedItem[] };
  const date = body.date ?? todayKST();
  if (!body.items?.length) {
    return NextResponse.json({ error: '저장할 항목이 없습니다.' }, { status: 400 });
  }
  return NextResponse.json({ entries: addEntries(date, body.items) }, { status: 201 });
}
