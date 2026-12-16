# pikachu-name: AI 식단 관리 PoC (수업용)

수업에서 만든 앱을 **내 GitHub + 내 Vercel 계정**으로 배포해 보는 레포입니다.
결강하신 분도 아래 순서대로 하면 Claude가 나머지를 진행합니다.

## 빠른 시작 (교육생용)

1. 터미널에서 이 레포를 받습니다.
   ```bash
   git clone https://github.com/DevYeop/pikachu-name.git
   cd pikachu-name
   ```
   이미 받아둔 분은 `git pull`.
2. 이 폴더에서 Claude Code를 실행합니다: `claude`
3. Claude에게 **"해줘"** 라고 말합니다. (또는 "배포해줘", `/deploy-to-vercel`)
4. Claude가 멈추고 부탁하는 것만 직접 하시면 됩니다.
   - ego lite 설치 파일 실행 (없을 때만)
   - GitHub 로그인, Vercel 로그인 (**비밀번호는 본인이 직접** 입력. Claude에게 알려주지 마세요)
   - Vercel이 GitHub 접근 권한을 물을 때 승인
5. 끝나면 `https://<프로젝트이름>.vercel.app` 주소가 나옵니다.

토스페이먼츠 결제 모듈과 개발자센터 키 설정은 수업 시간에 따로 안내합니다.

## Claude가 하는 일 (전체 절차)

자세한 절차는 [`.claude/skills/deploy-to-vercel/SKILL.md`](.claude/skills/deploy-to-vercel/SKILL.md), 지켜야 할 규칙은 [`CLAUDE.md`](CLAUDE.md)에 있습니다.

| 단계 | 내용 | 내가 할 일 |
|---|---|---|
| 0 | git, Node.js 18+ 확인 | 없으면 설치 |
| 1 | ego lite 브라우저 확인, 없으면 설치 안내 | 설치 파일 실행, 첫 실행 안내 완료 |
| 2 | 이 레포를 내 GitHub로 fork, 원격(origin/upstream) 정리 | GitHub 로그인, "Create fork" |
| 3 | `nutrition-poc`에서 `npm ci`, `npm test`, `npm run build` | 없음 |
| 4 | Vercel에서 내 repo import (Root Directory = `nutrition-poc`) 후 Deploy | Vercel 로그인, GitHub 권한 승인 |
| 5 | 배포 주소 열어서 동작 확인 | 없음 |

## 규칙 요약

- **배포는 GitHub push로만** 합니다. `vercel` CLI로 직접 배포하지 않습니다. 수정 → commit → `git push` 하면 Vercel이 자동 재배포합니다.
- **웹 작업은 ego lite 브라우저**로 합니다 (https://lite.ego.app).
- **로그인은 본인이 직접.** Claude는 비밀번호를 입력하거나 묻지 않습니다.
- **비밀 키는 커밋하지 않습니다.** 필요하면 Vercel 프로젝트의 Settings → Environment Variables에 넣습니다.

## 손으로 직접 할 때

1. https://github.com/DevYeop/pikachu-name/fork 에서 내 계정으로 fork
2. https://vercel.com/new 에서 GitHub로 로그인 → 내 `pikachu-name` Import
3. **Root Directory를 `nutrition-poc`로** 바꾸고 Deploy
4. 나온 주소 접속

## 자주 막히는 곳

- **Vercel 목록에 repo가 안 보임**: Import 화면의 "Adjust GitHub App Permissions"에서 `pikachu-name` 접근을 허용하세요.
- **배포했는데 화면이 다름 / 404**: Root Directory가 `nutrition-poc`인지 확인하세요 (Project Settings → Build and Deployment).
- **`ego-browser` 명령을 못 찾음**: ego lite를 한 번 열어 첫 실행 안내를 끝내고, 터미널을 새로 여세요.
- **선생님 레포가 업데이트됨**: GitHub 내 fork 화면에서 "Sync fork", 또는 `git pull upstream main && git push origin main`.
- **기록이 사라짐**: Vercel에서는 기록을 임시 폴더에 저장해서 시간이 지나면 사라질 수 있습니다 (PoC 한계).

## 앱 자체 (`nutrition-poc/`)

자연어로 먹은 음식을 입력하면 영양 성분을 분석하고 기록하는 Next.js 앱입니다. 실행 방법은 [`nutrition-poc/README.md`](nutrition-poc/README.md) 참고.
루트의 `index.html`은 서버 없이 열어보는 정적 버전입니다.
