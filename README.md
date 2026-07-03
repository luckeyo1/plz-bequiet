# ☕ Weekly Coffee Digest

매주 월요일 아침, 커피 관련 뉴스를 자동으로 수집·큐레이션해서
브랜드 카드 이미지와 함께 내 메일로 보내주는 자동화 봇.

## 동작 흐름

1. **수집** — 구글뉴스(한/영) + Sprudge, Perfect Daily Grind, Daily Coffee News, Fresh Cup, Global Coffee Report, CoffeeGeek, Barista Magazine, Bean Scene Magazine RSS에서 최근 8일 기사 수집, 중복 제거
2. **큐레이션** — Claude가 가장 흥미로운 주제 3개 선정 + 한국어 요약 + 카드 문구 작성 (전문지 기사를 포털 검색 결과보다 우선 고려)
3. **카드 생성** — 다크 바솔트 브랜드 톤에 그라디언트·그레인 텍스처·원두 일러스트를 더한 정사각(1080×1080) 카드 이미지 3장 자동 생성, 카드마다 톤이 살짝 다른 3색 팔레트로 세트감 연출 (인스타 바로 업로드 가능)
4. **발송** — Resend로 내 메일에 뉴스레터 + 카드 첨부 발송

전부 **무료 범위**에서 돌아갑니다. (GitHub Actions 무료, RSS 무료, Resend 무료 100통/일, Claude API만 소액 — 주 1회 호출이라 월 몇 백 원 수준)

---

## 세팅 (한 번만)

### 1. 이 폴더를 GitHub 저장소에 올리기

```bash
git init
git add .
git commit -m "coffee digest"
git remote add origin https://github.com/<본인아이디>/coffee-digest.git
git push -u origin main
```

### 2. Resend 가입 + API 키 발급

1. https://resend.com 가입 (무료)
2. API Keys 메뉴에서 키 생성 → `re_...` 복사
3. 처음엔 발신 주소로 `onboarding@resend.dev`를 그대로 쓰면 됩니다. 나중에 본인 도메인을 연결하면 `digest@yourdomain.com` 같은 주소로 보낼 수 있습니다.

### 3. Anthropic API 키

https://console.anthropic.com 에서 API 키 발급 → `sk-ant-...` 복사

### 4. GitHub Secrets 등록

저장소 → Settings → Secrets and variables → Actions → New repository secret 로 아래 4개 등록:

| 이름 | 값 |
|------|-----|
| `ANTHROPIC_API_KEY` | `sk-ant-...` |
| `RESEND_API_KEY` | `re_...` |
| `TO_EMAIL` | 받을 내 이메일 주소 |
| `FROM_EMAIL` | `onboarding@resend.dev` (또는 본인 도메인 주소) |

### 5. 바로 테스트

저장소 → Actions 탭 → "Weekly Coffee Digest" → **Run workflow** 버튼으로 즉시 실행해서 메일이 오는지 확인하세요. 이후엔 매주 월요일 아침에 자동으로 옵니다.

---

## 로컬에서 직접 돌려보기

```bash
npm install
ANTHROPIC_API_KEY=sk-ant-xxx \
RESEND_API_KEY=re_xxx \
TO_EMAIL=me@example.com \
FROM_EMAIL=onboarding@resend.dev \
npm start
```

## 커스터마이징

- **발송 요일/시간** — `.github/workflows/weekly-digest.yml`의 `cron` 값 수정 (UTC 기준)
- **뉴스 소스** — `src/collect.js`의 `FEEDS` 배열에 RSS URL 추가/삭제 (`tier: 'trade'`로 표시하면 큐레이션 시 우선 고려됨)
- **주제 개수·톤** — `src/curate.js`의 프롬프트 수정 (지금은 3개 선정)
- **카드 디자인** — `src/card.js`의 색상 상수(`BG_TOP`, `BG_BOTTOM`, `ACCENTS` 등)와 레이아웃 수정

## 테스트

```bash
npm test
```

`collect.js`(중복 제거·날짜 필터), `curate.js`(JSON 파싱), `card.js`(카드 렌더링) 핵심 로직에 대한 단위 테스트가 `test/`에 있습니다. Claude·Resend API를 실제로 호출하지 않아 키 없이도 실행됩니다. `git push`/PR 시 `.github/workflows/ci.yml`이 자동으로 실행합니다.

## 파일 구조

```
src/
  collect.js   RSS 수집 + 중복 제거
  curate.js    Claude 큐레이션 (주제 선정 + 요약)
  card.js      브랜드 카드 이미지 렌더링
  index.js     전체 파이프라인 + 메일 발송
test/          단위 테스트 (node:test)
.github/workflows/weekly-digest.yml   매주 자동 실행
.github/workflows/ci.yml              push/PR 시 테스트 실행
fonts/NotoSansKR.ttf   한글 렌더링용 폰트
```
