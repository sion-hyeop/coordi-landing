# Coordi 관리자 (coordi.dev/admin)

도안 앱 운영용 관리자 화면이에요. 빌드 없이 HTML · CSS · ES 모듈로 만든 정적 페이지라 GitHub Pages가 그대로 서비스해요.
디자인은 공공 서비스 포털 스타일(흰 헤더, 왼쪽 메뉴, 경로 표시, 테두리 박스, 위쪽 굵은 선이 있는 표)을 따랐어요. 스타일만 참고했고 정부 상징·로고·문구는 쓰지 않아요.

## 구조

| 경로 | 내용 |
|---|---|
| `index.html` | 관리자 화면 셸. `app/main.js`를 불러요 |
| `admin.css` | 레이아웃 · 표 · 박스 · 버튼 · 배지 · 차트 스타일 (Pretendard GOV 글꼴) |
| `app/config.js` | Firebase 웹 설정(공개해도 되는 값), SDK 버전, GA 속성 ID, 미리보기 스위치 |
| `app/fb.js` | Firebase JS SDK(gstatic, 버전 고정) 로드, Google 로그인, 관리자 확인, GA 토큰 보관 |
| `app/data.js` | Firestore 읽기·쓰기 한곳에 모음. 같은 모양의 메모리 백엔드(미리보기용)도 있어요 |
| `app/ga.js` | 미디어 Worker를 거쳐 GA4 보고서를 불러오고, 오류 설명과 인사이트 문장을 만들어요 |
| `app/devices.js` | GA 행을 기기별로 묶고 분류(실사용자·개발·심사·웹 방문만)하고 더해요. 요청과 화면이 없는 순수 계산이에요 |
| `app/ga-sample.js` | 미리보기와 GA 오류 때 쓰는 지어낸 기기 |
| `app/charts.js` | 손으로 쓴 SVG/HTML 차트 (선 그래프, 막대, 비율 막대, 단계 카드) |
| `app/ui.js` | 이스케이프되는 HTML 템플릿, 숫자·날짜 형식, 배지, 토스트, 확인 창, 페이지 번호 |
| `app/views/*.js` | 메뉴별 화면: `dashboard` · `people` · `content` · `users` · `inquiries` · `designs` 등 |
| `app/preview-data.js` | 미리보기용 가짜 데이터 (지어낸 닉네임과 숫자) |
| `gate.js` | 디자인 시안 페이지(`current/` 등)의 로그인 확인 |
| `current/`, `a/`, `b/`, `c/`, `shared/` | 앱 디자인 시안 (아래 참고) |

주소는 해시 라우팅이에요: `#/dashboard`, `#/people`, `#/people/a/{uid}`, `#/people/devices`, `#/people/d/{기기 키}`, `#/content`, `#/content/{postId}`, `#/users`, `#/users/{uid}`, `#/inquiries`, `#/inquiries/{id}`, `#/designs`, `#/designs/{current|a|b|c}`, `#/plans`, `#/plans/{id}`.

## 로그인과 권한

- Firebase Auth의 Google 로그인(팝업)을 써요. 승인 도메인: coordi.dev, www.coordi.dev, sion-hyeop.github.io, localhost.
- **관리자 여부는 Firestore 보안 규칙이 정해요.** 관리자 이메일 목록은 비공개 앱 저장소의 `firestore.rules`(`isAdmin()`)에만 있어요. 이 저장소는 공개라서 이메일이나 개인정보를 절대 넣지 않아요.
- 로그인하면 `inquiries`를 조건 없이 한 건 읽어 봐요. 관리자만 허용되는 읽기라서 `permission-denied`가 오면 "관리자 권한이 없는 계정이에요" 화면을 보여요.
- 디자인 시안 페이지도 로그인 뒤에만 보여요(`gate.js`). 다만 GitHub Pages는 정적 호스팅이라 파일 자체는 주소를 알면 열 수 있어요. 데이터는 전부 Firestore 규칙으로 보호돼요.

## 1. 대시보드 · GA 인사이트

- 보고서는 미디어 Worker의 `POST /ga/report`로 받아요. Worker가 관리자 토큰을 확인하고 읽기 전용 서비스 계정으로 GA4 Data API `runReport`를 불러서, 관리자에게 GA 권한이 따로 필요하지 않아요.
- 보여 주는 것: 오늘·7일·28일 활성 사용자, 신규 사용자, 세션, 1인당 사용 시간, 사용자 분류, 날짜별 활성 사용자(28일), 플랫폼 비율, 많이 본 화면, 이벤트 표, 뜨개 흐름(session_start → pattern_add → pattern_open → row_done → pattern_complete), 마켓 흐름(post_view → purchase_start → purchase_done), 뷰어 도구 사용, 인사이트 문장.
- GA를 못 불러오면 이유와 할 일을 적어 주고, 패널은 "예시 데이터" 표시를 붙여 채워요.
- 한 번 불러온 값은 5분 동안 다시 써요(기기별 화면과 같은 값). [새로고침]은 바로 다시 불러요. 한 번에 보고서 35개를 여덟 개씩 나눠 요청해요(GA는 한 속성에 동시에 열 개까지만 받아요).

### 사용자를 세는 방법

GA의 '사용자'는 사람이 아니라 **앱 설치 하나, 브라우저 하나**예요. 앱은 GA에 계정 번호를 보내지 않아요.

- 같은 기기로 다시 들어오면 세션만 늘고 사용자는 그대로예요. 로그인 여부와 상관없어요.
- 재설치, 앱 데이터·쿠키 삭제, 다른 브라우저, 시크릿 창, 7일 넘게 안 연 Safari는 새 사용자가 돼요. 휴대폰과 웹을 같이 쓰면 두 명이에요.
- `active1DayUsers` · `active7DayUsers` · `active28DayUsers`를 `date` 없이 28일 범위로 물으면 **날마다의 값을 더한 숫자**가 와요. 매일 쓴 한 명이 28명이 되니 쓰지 않아요. 원하는 기간을 그대로 넣고 `activeUsers`를 물어요.

GA는 사용자 목록을 주지 않아서, 한 기기에서 절대 바뀌지 않는 값으로 행을 나눠 받아요(`devices.js`의 `KEYS`). 앱은 첫 접속일 + 플랫폼 + 하드웨어 이름, 웹은 첫 접속일 + 주소 + 브라우저 + 운영체제예요. 그래서 어떤 기기도 두 묶음에 들어가지 않고, 묶음을 모두 더하면 GA의 전체 숫자와 같아요. 언어·지역·버전은 바뀔 수 있어서 키에 넣지 않아요. 같은 날 처음 쓴 같은 기종만 한 묶음에 여러 대가 들어가요. 예외로 시뮬레이터·에뮬레이터는 국가까지 키에 넣고, localhost는 날짜와 상관없이 모두 한 묶음이에요.

| 분류 | 기준 |
|---|---|
| 실사용자 | 실제 휴대폰·태블릿, 웹에서 기능(`ACTIONS`)을 한 번이라도 쓴 브라우저(기간과 상관없이). 누구의 기기인지는 몰라서 운영자와 테스터의 휴대폰도 들어가요 |
| 개발·테스트 | 하드웨어 이름이 `arm64`(iOS 시뮬레이터)나 `sdk_…`(Android 에뮬레이터), localhost |
| 스토어 심사·점검 | 지역을 숨기고 잠깐 켜진 기기(Google Play), Apple 본사 근처에서 잠깐 켜진 iOS 기기, 미국에서 잠깐 켜진 에뮬레이터, 설치만 하고 연 적 없는 기기 |
| 웹 방문만 | 웹을 열기만 한 방문. 대부분 검색 로봇 |

- 숫자는 기본으로 실사용자만 세요. 맨 위 '테스트 계정 수치'를 켜면 전부 더해요.
- 재설치 표시는 Android에만 있어요. 앱을 지우면 GA에 `app_remove`가 남는데 iPhone은 보내지 않아요. 같은 기종이 사흘 안에 같은 지역에서 새로 나타나면 같은 휴대폰으로 봐요. 지운 기록 하나는 새 설치 하나만 설명해요.
- '처음 접속'은 GA에 처음 잡힌 때예요. GA는 2026년 12월 5일에 켰고, 그 전부터 쓰던 앱은 GA가 들어간 버전으로 업데이트한 날 새 사용자로 잡혔어요.
- 지난 7일과 그 전 7일의 비교는 두 스토어의 앱에 모두 GA가 들어간 2026년 12월 23일 뒤의 날만으로 비교할 수 있을 때(2027년 1월 7일부터) 보여요. 그 전에는 원래 쓰던 사용자가 업데이트하면서 새로 잡혀서 늘어난 것처럼 보여요.
- 뜨개 흐름은 뒤 단계까지 간 사용자를 앞 단계에도 넣어요(`knitSteps`). 지난달에 넣은 도안으로 뜨는 사용자가 '이탈'로 보이지 않게 하려고요.
- 보고서 하나에 측정기준은 필터에 쓴 것까지 아홉 개가 한도예요. 키를 늘릴 때 `tests/devices.test.mjs`가 확인해 줘요.

자주 나오는 문제:

| 증상 | 할 일 |
|---|---|
| "확인되지 않은 앱" 경고 | OAuth 동의 화면이 검증 전이라 나와요. 고급 → 이동으로 계속. 동의 화면이 "테스트" 상태면 관리자 계정을 테스트 사용자로 추가해야 해요 |
| 속성 권한 없음 (403) | GA 관리 → 속성 액세스 관리에서 Worker의 서비스 계정을 "뷰어"로 추가 |
| API 꺼짐 | Google Cloud 콘솔(core-d-7ef1e) → "Google Analytics Data API" 사용 설정 |

### GA 맞춤 측정기준 등록 (이벤트 매개변수 보기)

이벤트 매개변수(`tool`, `method` 등)는 GA에 맞춤 측정기준으로 등록해야 `customEvent:tool`처럼 조회돼요. 등록 전에는 대시보드가 이벤트 이름만으로 보여 주고 안내를 띄워요.

GA → 관리 → 데이터 표시 → 맞춤 정의 → **맞춤 측정기준 만들기** → 범위 **이벤트**:

| 측정기준 이름(예) | 이벤트 매개변수 | 쓰는 이벤트 |
|---|---|---|
| 도구 | `tool` | tool_open (count/ink/pages), ink_stroke (pen/hl) |
| 방법 | `method` | row_done (tap/button/slide), login (apple/google/kakao) |
| 출처 | `source` | pattern_add (file/share/sample) |
| 구매 종류 | `kind` | purchase_done (pattern/buttons) |

등록한 뒤 들어온 데이터부터 집계돼요(지난 데이터는 채워지지 않아요). 숫자 매개변수(`rows`, `pages`, `charts`)는 필요하면 맞춤 측정항목으로 등록해요.

## 사용자별 현황 (개요)

앱을 쓰는 사람을 한 명씩 보는 화면이에요. 마켓 메뉴의 사용자별 현황(`#/users`)은 마켓 프로필과 조회·좋아요·구매를 보고, 여기는 앱 사용을 봐요. 로그인 사용자 목록과 기기 목록은 이어지지 않아요. GA가 계정을 모르기 때문이에요.

- **로그인 사용자** (`#/people`): 미디어 Worker의 `GET /admin/people`이 계정마다 한 줄씩 줘요. 로그인 방법, 가입일, 최근 접속, 도안 수, 뜬 단, 마지막 뜨개, PDF 백업, 이용권이 나와요. 이름과 이메일은 서버가 가려서 보내고 도안 이름은 보내지 않아요. 관리자와 테스트 계정은 '테스트 계정 수치'를 켜야 보여요.
- **기기별** (`#/people/devices`): 위에서 나눈 GA 묶음이에요. 로그인하지 않은 사용자도 나와요. 처음·최근 접속, 사용 시간, 접속 횟수, 한 일, 지역, 앱 버전을 최근 28일 또는 전체 기간(2026년 12월 5일부터)으로 봐요.
- 계정별 사용 시간은 기록하지 않아서 없어요. 넣으려면 앱이 기록해야 하고 개인정보처리방침도 먼저 바꿔야 해요.
- 가입일과 최근 로그인은 Worker의 서비스 계정에 Firebase 인증 뷰어(`roles/firebaseauth.viewer`) 역할이 있어야 읽혀요. 없으면 서버에 기록이 있는 계정만 나오고 화면에 안내가 떠요.

## 2~4. Firestore 데이터 (앱과 같이 씀)

| 컬렉션 | 관리자 화면에서 |
|---|---|
| `posts/{id}` (+ `media/{n}`, `private/file`) | 목록·검색·상태 필터, 필드 수정(`updatedAt` 서버 시각), 숨김/노출(`hidden`, `hiddenReason`), 삭제(하위 문서 먼저) |
| `likes/{uid}_{postId}`, `views/{uid}_{postId}`, `purchases/{id}` | 게시물별 · 사용자별 집계, 크리에이터별 판매 |
| `profiles/{uid}` (+ `private/info`) | 닉네임·역할·가입일, 상세에서 연락처·판매자 정보 |
| `inquiries/{id}` (+ `messages/{mid}`) | 실시간 목록(onSnapshot), 대화, 답변, 종료 |

- 답변: `messages`에 `{from:'admin', text, at: serverTimestamp(), adminUid}`를 쓰고, 문의를 `{status:'answered', lastFrom:'admin', lastText, userUnread:true, adminUnread:false, updatedAt}`로 한 번에(batch) 바꿔요. 앱이 같은 문서를 듣고 있어서 사용자에게 바로 보여요.
- 문의를 열면 `adminUnread:false`. [문의 종료]는 `status:'closed'`.
- 복합 색인이 필요한 쿼리는 쓰지 않아요(컬렉션 전체 또는 단일 필드 조건, 정렬은 브라우저에서).

## 5. 디자인 시안

- `current/`: 지금 앱 디자인(기준안), `a/`, `b/`, `c/`: 시안 자리.
- 각 시안 폴더: `theme.css`(색·모서리·글꼴 토큰), `screens.css`(화면 배치), `index.html`(화면 내용).
- `shared/frame.css`는 시안 바깥(헤더, 기기 미리보기 패널, 휴대폰 테두리)만 꾸며요. 앱 화면 디자인은 각 시안 폴더에 있어요. `shared/chart.js`는 코드로 만든 차트 무늬, `shared/logo.png`는 앱 로고.
- 관리자 화면 안에서는 `?embed=1`로 열려서 헤더가 숨고 높이를 부모에게 알려요.

## 로컬에서 보기

저장소 루트에서 `python3 -m http.server 8765` → <http://localhost:8765/admin/>

- `?preview=1` (localhost에서만 동작): Firebase 없이 가짜 데이터로 모든 화면을 보여요. 수정·숨김·답변도 메모리에서 동작해요.
- `?preview=signin`, `?preview=denied`: 로그인 화면, 권한 없음 화면.
- `node --test tests/*.mjs`: 사용자 집계와 공지 입력 검증을 점검해요.

## 기획 문서

- 날짜별 기획 슬라이드(HTML)를 목록으로 보여 주고, 누르면 그 자리에서 슬라이드를 넘겨 봐요. [전체 화면]도 있어요.
- 문서 파일은 이 공개 저장소에 두지 않아요. 비공개 앱 저장소의 `plans/`에서 만들고 `python3 plans/publish.py --upload`로 R2(`plans/`)에 올려요.
- 미디어 Worker의 `GET /admin/plans`, `GET /admin/plans/{id}`가 관리자 토큰을 확인한 뒤에만 내려 줘요.
- 슬라이드는 `sandbox="allow-scripts"` iframe에서 열려서, 안에 들어 있는 AI 생성 HTML이 관리자 화면에 접근하지 못해요.

## 공지와 출시 이벤트

운영 메뉴의 **공지·이벤트**에서 일반 공지, 업데이트, 출시 기념 선물 중 하나를 고른다. 초안은 로그인한 관리자의 브라우저에만 남는다. 게시를 확인하면 `config/announcement` 한 건을 바꾸므로 새 공지를 예약할 때도 이전 공지를 대체한다. 다른 관리자가 먼저 바꿨다면 다시 불러와야 한다. 운영 게시에는 Firestore 관리자 권한이 필요하다.

시간은 한국 표준시로 입력한다. 시작 시각부터 종료 시각 직전까지 보인다. 보관함으로 돌아온 뒤 한 번 보여 주거나 알림함에서만 열 수 있다. 앱 시작과 결제창에는 연결하지 않는다. 사진은 앱과 웹에 포함된 두 가지 중에서 고른다. 공지 본문은 일반 텍스트만 받는다.

출시 기념 선물은 기본 노출 기간이 14일이다. 무료 사용자가 직접 신청하면 계정당 한 번, 신청 시점부터 30일간 총 300 MB와 폴더별 ZIP 내보내기를 제공한다. 자동 결제가 없고 노출을 중지해도 이미 받은 혜택은 기간이 끝날 때까지 유지된다. 서버에 보관함과 체험 API를 먼저 배포해야 한다.

로컬 미리보기는 `/admin/?preview=1#/notices`에서 확인한다. 게시·중단 동작은 이 화면에서만 재현한다. `node --test tests/notices.test.mjs`로 입력 검증과 예약 시각을 점검할 수 있다.
