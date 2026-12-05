# coordi.dev

Coordi(코어디) 앱 소개 페이지. GitHub Pages(main 브랜치 루트) + 도메인 coordi.dev(Cloudflare DNS, DNS only).

- `index.html`, `assets/`: 소개 페이지. 한국어/English(브라우저 언어로 자동, 오른쪽 위 버튼으로 전환). 데모 차트는 코드로 만든 무늬예요(실제 판매 도안 없음).
- `admin/`: 앱 디자인 시안 비교(비밀번호 화면 `admin/gate.js`). GitHub Pages는 정적 호스팅이라 진짜 보안은 아니에요 — 파일 주소를 알면 열려요. 검색엔진에는 noindex.

로컬에서 보기: `python3 -m http.server 8000` → <http://localhost:8000>
