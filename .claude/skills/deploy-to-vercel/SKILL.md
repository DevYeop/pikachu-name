---
name: deploy-to-vercel
description: 교육생이 이 레포를 clone한 뒤 "해줘", "배포해줘", "셋업해줘"라고 하면 사용. ego lite 브라우저 확인·설치, 교육생 GitHub에 fork, Vercel import로 nutrition-poc 앱을 교육생 본인 Vercel 계정에 배포한다. vercel CLI 직접 배포는 금지.
---

# 수업용 앱을 교육생 본인 Vercel에 배포하기

목표: 교육생 본인의 GitHub repo(이 레포의 fork)를 Vercel이 import해서, `nutrition-poc` 앱이 교육생의 Vercel 주소(`https://<프로젝트>.vercel.app`)로 열리게 한다.

시작하기 전에 레포 루트의 `CLAUDE.md` 규칙을 다시 확인한다. 요약:
- 배포는 **GitHub push → Vercel 자동 배포**로만. `vercel` CLI로 직접 배포하지 않는다.
- 웹 작업은 **ego lite 브라우저**로 한다.
- 로그인(GitHub, Vercel)은 **교육생이 직접** 입력한다. Claude는 비밀번호·인증코드를 입력하지도, 묻지도 않는다.
- 원본 `DevYeop/pikachu-name`에는 push하지 않는다.

각 단계를 시작할 때 교육생에게 지금 무엇을 하는지 한 줄로 알려주고, 교육생 행동이 필요한 곳에서는 멈추고 기다린다.

## 0단계: 환경 확인

OS를 먼저 확인한다(Windows / macOS). 그다음 아래를 확인하고, 없는 것만 설치를 안내한다.

| 도구 | 확인 명령 | 없을 때 |
|---|---|---|
| git | `git --version` | https://git-scm.com/downloads |
| Node.js 18 이상 | `node -v` | https://nodejs.org (LTS) |
| GitHub CLI (선택) | `gh --version` | 없어도 됨. 브라우저로 fork |

## 1단계: ego lite 브라우저 확인·설치

ego lite는 AI 에이전트가 쓰기 좋은 데스크톱 브라우저다(https://lite.ego.app , https://github.com/citrolabs/ego-lite). 설치와 첫 실행(onboarding)을 마치면 `ego-browser` 명령이 PATH에 등록된다.

1. 설치 여부 확인
   - Windows PowerShell: `Get-Command ego-browser` (cmd는 `where ego-browser`, Git Bash는 `command -v ego-browser`)
   - macOS: `command -v ego-browser`
   - 찾으면 `ego-browser skill`을 실행해 사용법이 출력되는지 확인하고 2단계로 간다.
   - `Unknown command: skill`이 나오면 구버전이다. 교육생 동의를 받고 `ego-browser upgrade`를 실행한다.
2. 없으면 설치
   - 설치 파일 받는 곳: https://lite.ego.app (교육생에게 링크를 주고 직접 받게 한다)
     - Windows x64: https://cdn.ego.app/setup/windows/x64/egoliteSetup-Y7MbxKIuhzFB.exe
     - macOS Apple Silicon: https://cdn.ego.app/setup/macos/arm64/egolite-Y7MbxKIuhzFB.dmg
     - macOS Intel: https://cdn.ego.app/setup/macos/x64/egolite-Y7MbxKIuhzFB.dmg
     - 위 링크가 안 되면 https://lite.ego.app 에서 최신 설치 파일을 받는다.
   - 교육생이 설치 파일을 실행해 설치하고, ego lite를 열어 첫 실행 안내(크롬 데이터 가져오기 여부 등)를 끝낸다.
     Windows SmartScreen이 막으면 "추가 정보 → 실행"을 누르게 안내한다.
   - 끝났다고 하면 **새 터미널**에서 1번 확인을 다시 한다(이전 터미널은 PATH가 갱신되지 않는다).
   - 에이전트 연동 스킬을 따로 받고 싶으면: `npx skills add citrolabs/ego-lite` (선택)
3. 브라우저 조작은 `ego-browser skill` 출력에 나온 방법을 따른다.
   ego lite를 끝내 쓸 수 없으면, 교육생에게 알리고 같은 단계를 교육생이 평소 브라우저에서 하도록 링크와 클릭할 버튼 이름을 안내한다.

## 2단계: 교육생 GitHub에 내 repo 만들기 (fork)

1. ego lite로 https://github.com/login 을 연다. 교육생이 직접 로그인하게 하고 기다린다.
2. https://github.com/DevYeop/pikachu-name/fork 를 열어 "Create fork"를 누른다(Owner는 교육생 계정, 이름은 그대로 `pikachu-name` 권장).
   - `gh`가 로그인돼 있으면 대신 `gh repo fork DevYeop/pikachu-name --clone=false`로 해도 된다.
   - 로그인한 계정이 원본 주인(`DevYeop`)이면 fork할 수 없다. 이때는 fork와 3번을 건너뛰고 `DevYeop/pikachu-name`을 그대로 4단계에서 import한다.
   - 이미 fork가 있으면 새로 만들지 말고 그 repo를 쓴다. GitHub 화면의 "Sync fork"로 원본 최신 내용을 받는다.
3. 교육생 GitHub 아이디(`<아이디>`)를 확인하고, 지금 clone한 폴더의 원격을 정리한다.
   ```bash
   git remote rename origin upstream          # 원본(선생님 repo)은 upstream
   git remote add origin https://github.com/<아이디>/pikachu-name.git
   git fetch origin
   git remote -v
   ```
   이미 이렇게 되어 있으면 건너뛴다. push할 때 GitHub 로그인 창이 뜨면 교육생이 직접 로그인한다.

## 3단계: 로컬에서 앱이 빌드되는지 확인

```bash
cd nutrition-poc
npm ci
npm test
npm run build
```
셋 다 통과해야 다음 단계로 간다. 실패하면 오류를 읽고 고친 뒤 다시 돌린다. 고친 게 있으면 commit 후 `git push origin main`.

## 4단계: Vercel에서 import해서 배포

1. ego lite로 https://vercel.com/signup (계정 없음) 또는 https://vercel.com/login 을 연다.
   "Continue with GitHub"로 교육생이 직접 로그인하게 하고 기다린다. Hobby(무료) 플랜이면 된다.
2. https://vercel.com/new 를 연다. GitHub 저장소 목록에 `pikachu-name`이 안 보이면
   "Adjust GitHub App Permissions"(또는 Install)로 Vercel GitHub 앱에 이 repo 접근을 허용하게 한다(교육생이 직접 승인).
3. `<아이디>/pikachu-name` 옆 **Import**를 누르고 설정한다.
   - **Root Directory: `nutrition-poc`** (Edit 눌러서 선택. 이걸 안 하면 루트의 정적 index.html만 배포된다)
   - Framework Preset: Next.js (자동 인식)
   - Build/Output 설정: 기본값 그대로
   - Environment Variables: 비워둬도 된다. (`ANTHROPIC_API_KEY`는 선택. 넣는다면 교육생이 직접 값을 붙여넣게 한다)
4. **Deploy**를 누르고 빌드 로그가 끝날 때까지 기다린다. 실패하면 로그를 읽고, 코드를 고쳐서 **push로** 다시 배포한다.

## 5단계: 배포 확인

1. Vercel이 보여준 주소(`https://<프로젝트>.vercel.app`)를 ego lite로 연다.
2. 확인 항목
   - 첫 화면 "AI 식단 관리 PoC"가 뜬다.
   - 입력창에 `점심에 쌀밥 한 공기, 계란 2개 먹었어` 입력 → 분석 → 저장하면 오늘 현황에 반영된다.
3. 터미널에서도 확인할 수 있다: `curl -s https://<프로젝트>.vercel.app/api/summary` 가 JSON을 돌려주면 된다.
4. 교육생에게 배포 주소, GitHub repo 주소, Vercel 프로젝트 주소를 정리해서 알려준다.

## 이후 수정·재배포

- 코드를 고치면 `git add` → `git commit` → `git push origin main`. Vercel이 자동으로 다시 배포한다.
- `vercel`, `vercel deploy`, `vercel --prod`는 쓰지 않는다.
- 선생님 repo에 새 내용이 올라오면: GitHub의 fork 화면에서 "Sync fork" 또는 `git pull upstream main` 후 `git push origin main`.

## 알려진 한계

- 기록은 서버의 임시 폴더(`/tmp`)에 저장된다. Vercel에서는 잠시 뒤나 재배포 후 기록이 사라질 수 있다(PoC 범위).
- 영양 수치는 PoC용 임시 값이다.
