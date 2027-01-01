# coordi.dev

| 주소 | 내용 | 배포 |
|---|---|---|
| **coordi.dev** | 코어디 웹 서비스 (Flutter 웹 앱: 도안 인식·단 체크·마켓·웹 결제). 루트의 `index.html`, `main.dart.js`, `flutter*.js`, `assets/`, `icons/`, `manifest.json`, `version.json`, `favicon.png` | core-d `mobile/tool/deploy_web.sh`가 빌드해서 복사 → 이 저장소 push (GitHub Pages, main 루트) |
| coordi.dev/admin/ | 관리자 화면 (`admin/`, 자세한 내용은 `admin/README.md`) | push |
| coordi.dev/privacy/ · /support/ · /delete-account/ | 정책·지원 페이지 (스토어 등록 주소라 그대로 둬요). 공용 아이콘은 `static/` | push |
| coordi.dev/app/ | 예전 웹 앱 주소 → `/`로 이동 | push |
| **landing.coordi.dev** | 소개(랜딩) 페이지 (`about/`): 한국어, 영어는 `?lang=en`, 스토어·웹 버튼. 예전 `coordi.dev/about/`와 `about.coordi.dev`는 새 주소로 이동해요. | `npx wrangler deploy` (Cloudflare Workers 정적 파일, `wrangler.jsonc`) |

검색용 파일(`robots.txt`, `sitemap.xml`, `google….html`, 영문·숫자 32자 `.txt`)은 지우지 마세요. 설명은 core-d `mobile/tool/seo.md`에 있어요.

도메인: Cloudflare DNS. coordi.dev → GitHub Pages(DNS only), landing.coordi.dev → Cloudflare Worker 정적 자산(커스텀 도메인, 자동 생성).

로컬에서 보기: `python3 -m http.server 8000` → <http://localhost:8000> (웹 앱), <http://localhost:8000/about/> (소개 파일)
