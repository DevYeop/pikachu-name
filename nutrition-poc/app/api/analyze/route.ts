import { NextResponse } from 'next/server';
import { analyzeText } from '@/lib/analyze';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { text } = (await req.json()) as { text?: string };
  if (!text || !text.trim()) {
    return NextResponse.json({ error: '입력이 비어 있습니다.' }, { status: 400 });
  }
  const items = await analyzeText(text);
  return NextResponse.json({ items });
}
