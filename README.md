# coordi.dev

Coordi(코어디) 앱 소개 페이지. GitHub Pages(main 브랜치 루트) + 도메인 coordi.dev(Cloudflare DNS, DNS only).

- `index.html`, `assets/`: 소개 페이지. 한국어/English(브라우저 언어로 자동, 오른쪽 위 버튼으로 전환). 데모 차트는 코드로 만든 무늬예요(실제 판매 도안 없음).
- `admin/`: 관리자 화면(GA 인사이트, 마켓 콘텐츠, 사용자별 현황, 문의 답변, 디자인 시안). Google 로그인 + Firestore 보안 규칙으로 관리자만 데이터를 봐요. 자세한 내용은 `admin/README.md`. 검색엔진에는 noindex.

로컬에서 보기: `python3 -m http.server 8000` → <http://localhost:8000>
