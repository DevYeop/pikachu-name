import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ruleParse, analyzeText } from '../lib/analyze';
import { findFood, toGrams, nutrientsFor } from '../lib/nutrition';
import { sumNutrients, EMPTY } from '../lib/nutrition';

test('규칙 파서: 예시 문장에서 음식, 수량, 단위, 식사 구분을 추출한다', () => {
  const items = ruleParse('아침에 계란 3개, 현미밥 한 공기, 닭가슴살 200g 먹었어.');
  assert.deepEqual(items.map((i) => [i.name, i.amount, i.unit, i.mealType]), [
    ['계란', 3, '개', '아침'],
    ['현미밥', 1, '공기', '아침'],
    ['닭가슴살', 200, 'g', '아침'],
  ]);
});

test('단위 환산: 공기, 개, g를 그램으로 바꾼다', () => {
  const rice = findFood('현미밥')!;
  assert.equal(toGrams(1, '공기', rice), 210);
  const egg = findFood('계란')!;
  assert.equal(toGrams(3, '개', egg), 150);
  assert.equal(toGrams(200, 'g', findFood('닭가슴살')!), 200);
  assert.equal(toGrams(1, '숟가락', egg), null);
});

test('영양 계산: 닭가슴살 200g의 단백질은 60g이다', () => {
  const n = nutrientsFor(findFood('닭가슴살')!, 200);
  assert.equal(n.protein, 60);
  assert.equal(n.kcal, 266);
});

test('분석: DB 식품은 source가 db이고 미등록 음식은 unknown이다', async () => {
  delete process.env.ANTHROPIC_API_KEY;
  const items = await analyzeText('계란 2개, 정체불명 떡볶이 1인분');
  assert.equal(items[0].source, 'db');
  assert.equal(items[0].grams, 100);
  assert.equal(items[1].source, 'unknown');
  assert.equal(items[1].nutrients.kcal, 0);
});

test('합계: sumNutrients는 빈 목록에 대해 0을 돌려준다', () => {
  assert.deepEqual(sumNutrients([]), EMPTY);
});
