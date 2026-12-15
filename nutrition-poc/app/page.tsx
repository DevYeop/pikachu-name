'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { NUTRIENT_KEYS, NUTRIENT_LABEL, NUTRIENT_UNIT, findFood, nutrientsFor, type Nutrients } from '@/lib/nutrition';
import { MEAL_TYPES, type AnalyzedItem, type Entry, type Goals, type MealType } from '@/lib/types';

type Summary = {
  date: string;
  rows: { key: keyof Nutrients; label: string; unit: string; total: number; goal: number; pct: number; remaining: number }[];
  entries: Entry[];
  goals: Goals;
  trend: { date: string; kcal: number }[];
};

const SOURCE_LABEL = { db: 'DB', ai: 'AI 추정', unknown: '미확인' } as const;

export default function Page() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [text, setText] = useState('');
  const [draft, setDraft] = useState<AnalyzedItem[]>([]);
  const [goalsForm, setGoalsForm] = useState<Goals | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async (date?: string) => {
    const res = await fetch(`/api/summary${date ? `?date=${date}` : ''}`);
    const data: Summary = await res.json();
    setSummary(data);
    setGoalsForm((g) => g ?? data.goals);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function analyze() {
    if (!text.trim()) return;
    setBusy(true);
    setMsg('');
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    setBusy(false);
    if (!res.ok) return setMsg('분석에 실패했습니다.');
    const data = (await res.json()) as { items: AnalyzedItem[] };
    setDraft(data.items);
    if (!data.items.length) setMsg('음식을 찾지 못했습니다.');
  }

  function updateDraft(i: number, patch: Partial<AnalyzedItem>) {
    setDraft((items) =>
      items.map((it, idx) => {
        if (idx !== i) return it;
        const next = { ...it, ...patch };
        if (typeof patch.grams === 'number' && it.source === 'db') {
          const food = findFood(it.name);
          if (food) next.nutrients = nutrientsFor(food, patch.grams as number);
        }
        return next;
      }),
    );
  }

  async function saveDraft() {
    if (!summary || !draft.length) return;
    setBusy(true);
    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ date: summary.date, items: draft }),
    });
    setBusy(false);
    if (!res.ok) return setMsg('저장에 실패했습니다.');
    setDraft([]);
    setText('');
    setMsg('저장했습니다.');
    load(summary.date);
  }

  async function patchEntry(id: string, body: { grams?: number; mealType?: MealType }) {
    const res = await fetch(`/api/entries/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) setMsg((await res.json()).error);
    if (summary) load(summary.date);
  }

  async function deleteEntry(id: string) {
    await fetch(`/api/entries/${id}`, { method: 'DELETE' });
    if (summary) load(summary.date);
  }

  async function saveGoals() {
    if (!goalsForm) return;
    const res = await fetch('/api/goals', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(goalsForm),
    });
    if (!res.ok) return setMsg((await res.json()).error);
    setMsg('목표를 저장했습니다.');
    if (summary) load(summary.date);
  }

  if (!summary) return <main><p>불러오는 중…</p></main>;

  const draftKcal = draft.reduce((s, it) => s + it.nutrients.kcal, 0);

  return (
    <main>
      <h1>AI 식단 관리 PoC</h1>

      <section>
        <h2>자연어 식단 입력</h2>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="예: 아침에 계란 3개, 현미밥 한 공기, 닭가슴살 200g 먹었어."
        />
        <div className="row" style={{ marginTop: 8 }}>
          <button onClick={analyze} disabled={busy || !text.trim()}>분석</button>
          {msg && <span className="msg">{msg}</span>}
        </div>

        {draft.length > 0 && (
          <>
            <h2 style={{ marginTop: 20 }}>분석 결과 확인 · 수정</h2>
            <table>
              <thead>
                <tr><th>음식</th><th>섭취량</th><th>그램</th><th>식사</th><th className="r">kcal</th><th>출처</th><th /></tr>
              </thead>
              <tbody>
                {draft.map((it, i) => (
                  <tr key={i}>
                    <td>{it.name}</td>
                    <td>{it.amount} {it.unit ?? ''}</td>
                    <td>
                      {it.grams !== null ? (
                        <input
                          className="num"
                          type="number"
                          value={it.grams}
                          onChange={(e) => updateDraft(i, { grams: Number(e.target.value) })}
                        />
                      ) : '-'}
                    </td>
                    <td>
                      <select value={it.mealType} onChange={(e) => updateDraft(i, { mealType: e.target.value as MealType })}>
                        {MEAL_TYPES.map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </td>
                    <td className="r">{Math.round(it.nutrients.kcal)}</td>
                    <td><span className={`badge ${it.source}`}>{SOURCE_LABEL[it.source]}</span></td>
                    <td>
                      <button className="ghost" onClick={() => setDraft((d) => d.filter((_, idx) => idx !== i))}>제외</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="row" style={{ marginTop: 12 }}>
              <span className="muted">합계 {Math.round(draftKcal)} kcal · 저장 날짜 {summary.date}</span>
              <button onClick={saveDraft} disabled={busy}>확인하고 저장</button>
              <button className="ghost" onClick={() => setDraft([])}>취소</button>
            </div>
          </>
        )}
      </section>

      <section>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>{summary.date} 영양 섭취 현황</h2>
          <div className="row">
            <button className="ghost" onClick={() => load(shift(summary.date, -1))}>이전 날</button>
            <button className="ghost" onClick={() => load(shift(summary.date, 1))}>다음 날</button>
          </div>
        </div>
        <table>
          <thead>
            <tr><th>항목</th><th className="r">섭취량</th><th className="r">목표</th><th>달성률</th><th className="r">잔여량</th></tr>
          </thead>
          <tbody>
            {summary.rows.map((r) => (
              <tr key={r.key}>
                <td>{r.label}</td>
                <td className="r">{r.total} {r.unit}</td>
                <td className="r">{r.goal} {r.unit}</td>
                <td>
                  <div className="row">
                    <div className="bar" style={{ flex: 1 }}>
                      <div className={r.pct > 100 ? 'over' : ''} style={{ width: `${Math.min(r.pct, 100)}%` }} />
                    </div>
                    <span>{r.pct}%</span>
                  </div>
                </td>
                <td className="r">{r.remaining} {r.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>최근 7일 칼로리</h2>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <BarChart data={summary.trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(v) => `${v} kcal`} />
              <Bar dataKey="kcal" fill="#2f6fed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section>
        <h2>{summary.date} 식단 기록</h2>
        {summary.entries.length === 0 ? (
          <p className="muted">아직 기록이 없습니다.</p>
        ) : (
          <table>
            <thead>
              <tr><th>식사</th><th>음식</th><th>그램</th><th className="r">kcal</th><th /></tr>
            </thead>
            <tbody>
              {summary.entries.map((e) => (
                <tr key={e.id}>
                  <td>
                    <select value={e.mealType} onChange={(ev) => patchEntry(e.id, { mealType: ev.target.value as MealType })}>
                      {MEAL_TYPES.map((m) => <option key={m}>{m}</option>)}
                    </select>
                  </td>
                  <td>{e.name} <span className={`badge ${e.source}`}>{SOURCE_LABEL[e.source]}</span></td>
                  <td>
                    {e.source === 'db' ? (
                      <input
                        className="num"
                        type="number"
                        defaultValue={e.grams ?? 0}
                        onBlur={(ev) => {
                          const v = Number(ev.target.value);
                          if (v !== e.grams) patchEntry(e.id, { grams: v });
                        }}
                      />
                    ) : '-'}
                  </td>
                  <td className="r">{Math.round(e.nutrients.kcal)}</td>
                  <td><button className="danger" onClick={() => deleteEntry(e.id)}>삭제</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>개인 영양 목표</h2>
        {goalsForm && (
          <>
            <div className="grid-goals">
              {NUTRIENT_KEYS.map((k) => (
                <label key={k}>
                  {NUTRIENT_LABEL[k]} ({NUTRIENT_UNIT[k]})
                  <input
                    type="number"
                    value={goalsForm[k]}
                    onChange={(e) => setGoalsForm({ ...goalsForm, [k]: Number(e.target.value) })}
                  />
                </label>
              ))}
            </div>
            <div className="row" style={{ marginTop: 12 }}>
              <button onClick={saveGoals}>목표 저장</button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function shift(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
