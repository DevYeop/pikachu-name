# AI 식단 관리 PoC

요구사항 명세서(v0.1) 중 PoC 범위만 구현했습니다.
포함: 자연어 입력 → 영양 분석 → 확인·수정 후 저장, 식단 기록 수정·삭제, 개인 목표 설정, 오늘 현황과 최근 7일 칼로리 차트.
제외(후속): 주별·월별 통계, 체중 관리, AI 피드백, 즐겨찾기, 사진 분석, 공공 식품 DB 연동.

## 실행

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # 파서·단위 환산·영양 계산 테스트
```

## LLM 설정 (선택)

- `ANTHROPIC_API_KEY`가 없으면 규칙 기반 파서로 동작합니다.
- 키를 설정하면 Claude로 음식·수량·식사 구분을 추출하고, 식품 DB에 없는 음식은 AI 추정치를 씁니다.
- 모델은 `ANTHROPIC_MODEL`로 바꿀 수 있고 기본값은 `claude-sonnet-5-5`입니다.

## 주의

- 영양 수치는 PoC용 임시 값입니다(`lib/nutrition.ts`의 `FOODS`). 실제 값이 아닙니다.
- 데이터는 `data/store.json`에 저장되며 DB 대신 파일을 씁니다.
