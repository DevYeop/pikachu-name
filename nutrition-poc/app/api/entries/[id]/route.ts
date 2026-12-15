import { NextResponse } from 'next/server';
import { deleteEntry, updateEntry, type EntryPatch } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const patch = (await req.json()) as EntryPatch;
  const result = updateEntry(params.id, patch);
  if (result === null) return NextResponse.json({ error: '없는 항목입니다.' }, { status: 404 });
  if (result === 'not_editable') {
    return NextResponse.json({ error: 'DB 식품이 아니라 그램 수정이 불가능합니다.' }, { status: 422 });
  }
  return NextResponse.json({ entry: result });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ok = deleteEntry(params.id);
  if (!ok) return NextResponse.json({ error: '없는 항목입니다.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
