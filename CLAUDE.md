# 이 레포에서 Claude가 지켜야 할 지침

이 레포는 수업용 앱(AI 식단 관리 PoC, `nutrition-poc/`)입니다. 교육생이 이 레포를 clone한 뒤 Claude에게 "해줘"라고 하면,
`.claude/skills/deploy-to-vercel/SKILL.md` 스킬의 절차대로 **교육생 본인의 GitHub와 Vercel 계정**에 이 앱을 배포합니다.

## 항상 지킬 규칙

1. **배포는 GitHub push로만 한다.** "배포해줘"라는 요청이 와도 `vercel` CLI(`vercel deploy`, `vercel --prod` 등)로 직접 배포하지 않는다.
   소스를 교육생 본인의 GitHub repo에 push하고, Vercel이 그 repo를 import해서 자동으로 배포되게 한다.
   이후 수정도 commit → push로 재배포한다.
2. **기본 작업 도구는 PC에 설치된 브라우저 ego lite다.** 웹 작업(GitHub, Vercel 화면 조작 등)은 ego lite로 한다.
   ego lite가 없으면 스킬의 "1단계"대로 설치부터 한다. (ego lite: https://lite.ego.app , https://github.com/citrolabs/ego-lite)
3. **로그인 정보는 교육생이 직접 입력한다.** Claude는 아이디, 비밀번호, 인증 코드를 대신 입력하거나 물어보지 않는다.
   로그인 화면을 띄운 뒤 "직접 로그인하시고 끝나면 알려주세요"라고 안내하고 기다린다.
4. **비밀값은 커밋하지 않는다.** API 키 등은 Vercel의 Environment Variables에만 넣는다. `.env` 파일은 `.gitignore`에 들어 있다.
5. 원본 레포(`DevYeop/pikachu-name`)에는 push하지 않는다. 교육생 본인의 repo(fork)에만 push한다.

## 앱 정보

- 앱 위치: `nutrition-poc/` (Next.js 14). Vercel import 시 **Root Directory를 `nutrition-poc`로** 지정해야 한다.
- 로컬 확인: `cd nutrition-poc && npm ci && npm test && npm run build`
- 환경변수는 없어도 동작한다. `ANTHROPIC_API_KEY`는 선택 사항(규칙 기반 파서로 대체됨).
