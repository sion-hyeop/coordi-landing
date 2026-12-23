// 시안 A: the app as redesigned on 2026-12-07 (outlined choice tiles, 필수 tags, step bar, dashed
// file boxes, two-column home cards, banner, count + sort, underline tabs, chat layout, coupon
// card + payment summary). A copy of ../shared/proto.js changed for that design; C stays as it was.
// Interactive prototype of the Coordi app.
// A variant only brings its own theme.css (colour, radius and font tokens), so a new design is
// mostly a new set of tokens. Everything here is fake data in memory: sign-in, patterns, the
// marketplace, 단추 and 문의하기 all react to clicks the way the app does, nothing is stored.
(function () {
  const BASE = 'https://media.coordi.dev/v/';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const won = (n) => (n ? '₩' + n.toLocaleString('ko-KR') : '무료');
  const ic = (n, cls = '') => `<i class="ms ${cls}">${n}</i>`;
  const FREE = 2, LOGO = '../shared/logo.png';

  const POSTS = [
    { id: 'snood', title: '[샘플] 눈꽃 키링 (코바늘)', price: 3500, cat: 'doll', diff: '초급', yarn: '코튼 사 (아이보리·블루)', needle: '코바늘 2/0호 (2.0mm)', gauge: '-', size: '지름 7cm', pages: 4, tags: ['키링', '눈꽃', '코바늘'], likes: 1, views: 3,
      v: 'videos/sample-coordi/1e700380-0d8f-41fa-b58c-3d7c31f0561d.mp4', th: 'images/sample-coordi/e0ff00d5-902b-492c-8914-30f12eb29b5b.jpg' },
    { id: 'cherry', title: '[샘플] 코바늘 화이트 비니', price: 5000, cat: 'hat', diff: '중급', yarn: '아크릴 울 혼방 (아이보리)', needle: '코바늘 5/0호 (3.0mm)', gauge: '10cm 18코 14단', size: '프리 (둘레 54cm)', pages: 6, tags: ['비니', '코바늘', '겨울'], likes: 0, views: 3,
      v: 'videos/sample-coordi/2d5eb344-4505-49a0-bd8d-b63afee2b62f.mp4', th: 'images/sample-coordi/b73fa54d-9ef0-4335-924b-f7a702d48114.jpg' },
    { id: 'cow', title: '[샘플] 핑크 아미구루미 인형', price: 3500, cat: 'doll', diff: '입문', yarn: '아크릴 중세사 (분홍)', needle: '코바늘 4/0호 (2.5mm)', gauge: '-', size: '높이 9cm', pages: 6, tags: ['아미구루미', '인형', '코바늘'], likes: 0, views: 1,
      v: 'videos/sample-coordi/d9dd779c-691c-4dc1-a5e9-7d220168173b.mp4', th: 'images/sample-coordi/bcdcedb7-bd69-46fc-a084-b0088cf1da03.jpg' },
  ];
  const CATS = [['all', '전체'], ['top', '상의·카디건'], ['hat', '모자'], ['scarf', '목도리·숄'], ['bag', '가방'], ['doll', '인형·소품']];
  const PACKS = [[5, 1100], [12, 2500], [30, 5900]];
  const CREATOR = { name: '샘플 공방', bio: '마켓 테스트용 가상 도안이에요.' };

  const S = {
    stack: [{ s: 'login' }], tab: 'home', homeTab: 'active', sort: 'recent', msort: 'new', pro: false, streak: 3, plan: 'yearly', coupon: null, upStep: 0, cat: 'all', role: null, nick: '', buttons: 0, extra: 0, count: false,
    liked: new Set(), owned: new Set(),
    patterns: [
      { id: 'p1', name: '레몬 미튼', cols: 31, rows: 38, done: 14, last: '2시간 전' },
      { id: 'p2', name: '눈꽃 비니', cols: 35, rows: 33, done: 33, last: '3일 전' },
    ],
    inq: [{ id: 1, cat: '결제', subject: '결제했는데 Pro가 안 열려요', status: '답변 완료', unread: true, msgs: [['u', '1년 요금제를 결제했는데 아직 무료로 나와요.'], ['a', '안녕하세요, 운영팀입니다. 확인해 보니 결제 확인이 늦어졌어요. 지금은 Pro가 정상으로 열려 있어요.']] }],
    seq: 3,
  };  // ?screen=home opens signed in, on the home tab (the admin 시안 tab shows login and home side by side)
  if (/[?&]screen=home\b/.test(location.search)) S.stack = [{ s: 'root' }];

  const slots = () => (S.pro ? Infinity : FREE);
  const top = () => S.stack[S.stack.length - 1];
  const post = (id) => POSTS.find((p) => p.id === id);
  const pattern = (id) => S.patterns.find((p) => p.id === id);

  // ---------- chart ----------
  function motif(c, r, cols, rows) {
    const cx = (cols - 1) / 2, cy = rows * 0.55, dx = Math.abs(c - cx), dy = Math.abs(r - cy);
    if (dx / (cols * 0.34) + dy / (rows * 0.3) < 1) return dx + dy < cols * 0.12 ? 'b' : 'a';
    if (r > rows * 0.12 && r < rows * 0.22 && Math.abs(c - cx - 2) < 3 - (r % 3)) return 'c';
    if (r === rows - 4 && c % 2 === 0) return 'c';
    if (r === rows - 2 && c % 4 === 1) return 'a';
    return '';
  }
  function chart(cols, rows, done, big) {
    const s = 10, W = cols * s, H = rows * s;
    let o = `<svg class="chart" viewBox="-1 -1 ${W + (big ? 26 : 2)} ${H + 2}">`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const m = motif(c, r, cols, rows); o += `<rect class="${m || 'bg'}" x="${c * s}" y="${r * s}" width="${s}" height="${s}"/>`; }
    let g = '';
    for (let i = 0; i <= cols; i++) g += `M${i * s} 0V${H}`;
    for (let j = 0; j <= rows; j++) g += `M0 ${j * s}H${W}`;
    o += `<path class="grid" d="${g}"/>`;
    if (big) for (let j = 0; j < rows; j++) o += `<text x="${W + 5}" y="${j * s + 7.5}" font-size="6.5">${rows - j}</text>`;
    for (let k = 0; k < done; k++) o += `<rect class="dn" x="0" y="${H - (k + 1) * s}" width="${W}" height="${s}"/>`;
    if (big && done < rows) o += `<rect class="next-row" data-act="done" x="-1" y="${H - (done + 1) * s - 1}" width="${W + 2}" height="${s + 2}" rx="1.5"/>`;
    return o + '</svg>';
  }

  // ---------- small pieces ----------
  const pct = (p) => Math.round((p.done / p.rows) * 100);
  const avatar = (t = 'S') => `<span class="avatar">${esc(t)}</span>`;
  const coin = (n = 18) => `<i class="coin" style="width:${n}px;height:${n}px"></i>`;
  function tabbar() {
    const b = (k, icon, l) => `<button data-act="tab" data-v="${k}" class="${S.tab === k ? 'on' : ''}">${ic(icon)}${l}</button>`;
    return `<nav class="tabbar">${b('home', 'home', '홈')}${b('market', 'storefront', '마켓')}${b('me', 'person', '프로필')}</nav>`;
  }
  // kit (mirrors mobile/lib/ui/widgets/kit.dart)
  const req = (on = true) => `<span class="req ${on ? '' : 'opt'}">${on ? '필수' : '선택'}</span>`;
  const ftitle = (t, r, help = '') => `<div class="ft"><b>${t}</b>${r === undefined ? '' : req(r)}</div>${help ? `<p class="fh">${help}</p>` : ''}`;
  const count = (n, unit, sort) => `<div class="cnt"><span><em>${n}</em>${unit}</span>${sort || ''}</div>`;
  const sortBtn = (act, label) => `<button class="sortb" data-act="${act}">${ic('swap_vert')}${label}</button>`;
  const tile = (label, on, act, v) => `<button class="tile ${on ? 'on' : ''}" data-act="${act}" data-v="${v}">${label}</button>`;
  const notes = (l) => `<ul class="notes">${l.map((t) => `<li>${ic('check')}<span>${t}</span></li>`).join('')}</ul>`;
  const emptyS = (icon, t, b = '') => `<div class="emptyS"><i>${ic(icon)}</i><b>${t}</b>${b ? `<p>${b}</p>` : ''}</div>`;
  const pill = (t, cls = '') => `<span class="spill ${cls}">${t}</span>`;
  const hash = (t) => `<span class="hash">#${t}</span>`;
  const bottom = (prim, act, sec, sact) => `<footer class="bbar">${sec ? `<button class="btn ghost" data-act="${sact}">${sec}</button>` : ''}<button class="btn" data-act="${act}">${prim}</button></footer>`;
  const crown = `<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 10H5z"/></svg>`;
  const toast = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };
  const sheet = (h) => { $('#sheet').innerHTML = h ? `<div class="scrim" data-act="sheet-close"></div><div class="sheet" role="dialog">${h}</div>` : ''; };
  const dialog = (title, body, ok, act, extra = '') => sheet(`<div class="dlg"><h3>${title}</h3><p>${body}</p><div class="row"><button class="btn ghost" data-act="sheet-close">취소</button><button class="btn" data-act="${act}" ${extra}>${ok}</button></div></div>`);

  // ---------- screens ----------
  const V = {};
  V.login = () => `<section class="login"><img class="logo" src="${LOGO}" alt="">
    <h2>도안 PDF만 열면<br>단마다 체크할 수 있어요</h2><p>로그인하면 진행 기록과 도안이<br>다른 기기에도 자동으로 동기화돼요.</p><div class="sp"></div>
    <button class="pill" data-act="signin"><i class="disc k"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="#000" d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9l-.9 3.3c-.1.3.3.5.5.3l3.9-2.6c.4 0 .8.1 1.3.1 5 0 9-3.1 9-7s-4-7-9-7z"/></svg></i><span>카카오로 계속하기</span></button>
    <button class="pill" data-act="signin"><i class="disc a">${ic('phone_iphone')}</i><span>Apple로 계속하기</span></button>
    <button class="pill" data-act="signin"><i class="disc g"><b>G</b></i><span>Google로 계속하기</span></button>
    <button class="guest" data-act="signin">로그인 없이 시작하기</button></section>`;

  V.home = () => {
    const at = (p) => (p.last === '방금' ? 0 : p.last ? parseInt(p.last, 10) * (p.last.includes('일') ? 24 : 1) : 999);
    const list = S.patterns.slice();
    if (S.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (S.sort === 'progress') list.sort((a, b) => pct(b) - pct(a));
    else list.sort((a, b) => (a.done >= a.rows) - (b.done >= b.rows) || at(a) - at(b));
    const sorts = { recent: '최근 뜬 순', progress: '진행률 순', name: '이름 순' };
    return `<section class="scr"><header class="hd"><h1>내 도안</h1><button class="streak" data-act="toast" data-t="${S.streak}일 연속으로 떴어요">${ic('local_fire_department')}<b>${S.streak}</b>일</button>
      <button class="crown ${S.pro ? 'on' : ''}" data-act="pro" aria-label="요금제">${crown}</button></header>
      <div class="body"><div class="stitle"><h2>내 도안</h2><span class="slot">${S.pro ? 'Pro · 도안 무제한' : `무료 ${S.patterns.length} / ${FREE}`}</span></div>
      ${count(S.patterns.length, '개의 도안', sortBtn('sort', sorts[S.sort]))}
      <button class="drop row1" data-act="upload">${ic('picture_as_pdf')}<b>도안 PDF 추가</b><span class="dbtn">${ic('add')}PDF 고르기</span></button>
      ${list.length ? `<div class="cards">${list.map((p) => `<div class="card" data-act="open" data-id="${p.id}"><div class="th">${chart(p.cols, p.rows, p.done, false)}${p.done >= p.rows ? '<u>완성</u>' : ''}</div>
        <div class="t1"><b>${esc(p.name)}</b><button class="more" data-act="del-ask" data-id="${p.id}" aria-label="더보기">${ic('more_horiz')}</button></div><div class="bar ${p.done >= p.rows ? 'ok' : ''}"><i style="width:${pct(p)}%"></i></div>
        <strong class="${p.done >= p.rows ? 'okt' : ''}">${p.done >= p.rows ? '완성' : pct(p) + '%'}</strong><small>${p.last ? '마지막 뜨개 ' + p.last : '아직 시작 전'}</small></div>`).join('')}</div>` : emptyS('grid_on', '아직 도안이 없어요', 'PDF를 올리면 차트를 찾아 단마다 체크할 수 있게 준비해요')}
      </div>${tabbar()}</section>`;
  };

  V.viewer = (t) => {
    const p = pattern(t.id), r = p.done, line = `${r} / ${p.rows}단 · ${(r * p.cols).toLocaleString()} / ${(p.rows * p.cols).toLocaleString()}코`;
    return `<section class="scr viewer"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">${esc(p.name)}</b>
      <button class="ib" data-act="undo" ${r ? '' : 'disabled'} aria-label="되돌리기">${ic('undo')}</button><button class="ib ${S.count ? 'on' : ''}" data-act="count" aria-label="코/단 세기">${ic('straighten')}</button>
      <button class="ib" data-act="pen" aria-label="필기">${ic('edit')}</button><button class="ib" data-act="more" aria-label="더보기">${ic('more_horiz')}</button></header>
      <div class="vprog"><div class="line"><small>1쪽</small><div class="bar"><i style="width:${pct(p)}%"></i></div><span>${pct(p)}%</span></div><div class="nums">${line}</div></div>
      <div class="vpage"><button class="rescan" data-act="rescan">${ic('document_scanner')} 도안 재인식</button><div class="sheetpg"><h4>${esc(p.name)}</h4><div class="sub">Back-of-hand colourwork chart · ${p.cols} stitches × ${p.rows} rounds</div>${chart(p.cols, p.rows, p.done, true)}</div></div>
      <footer class="vpanel"><button class="tool" data-act="pages">${ic('view_sidebar')}페이지</button><button class="tool" data-act="undo" ${r ? '' : 'disabled'}>${ic('undo')}되돌리기</button>
      ${r >= p.rows ? `<button class="next fin" data-act="back">${ic('check_circle')}<span><b>완성!</b><small>홈으로</small></span></button>` : `<button class="next" data-act="done">${ic('check')}<span><b>${r + 1}단 완료</b><small>${p.cols}코</small></span></button>`}</footer></section>`;
  };

  const ratio = (p) => (p.id === 'snood' || p.id === 'cow' || p.up ? 1.3 : 1.0);
  function pinTile(p, i, list) {
    return `<div class="pin lc" data-act="feed" data-i="${i}" data-src="${list}"><div class="cv" style="aspect-ratio:1/${ratio(p)}"><img src="${BASE + p.th}" alt="" loading="lazy"><em>${ic('play_arrow')}${p.views}</em>${S.owned.has(p.id) ? '<u>구매함</u>' : ''}</div>
      <b>${esc(p.title)}</b><div class="pr"><span>${won(p.price)}</span><small class="${S.liked.has(p.id) ? 'lk' : ''}">${ic(S.liked.has(p.id) ? 'favorite' : 'favorite_border')}${p.likes + (S.liked.has(p.id) ? 1 : 0)}</small></div>
      <div class="hashes">${hash(CATS.find((c) => c[0] === p.cat)[1])}${hash(p.diff)}</div>
      <div class="by" data-act="creator">${avatar('코')}${CREATOR.name}</div></div>`;
  }
  function board(list, key) {
    const cols = [[], []], h = [0, 0];
    list.forEach((p, i) => { const c = h[0] <= h[1] ? 0 : 1; cols[c].push(pinTile(p, i, key)); h[c] += ratio(p) + 0.5; });
    return `<div class="pins"><div class="col">${cols[0].join('')}</div><div class="col">${cols[1].join('')}</div></div>`;
  }
  const mlist = () => {
    const l = POSTS.filter((p) => S.cat === 'all' || p.cat === S.cat);
    if (S.msort === 'popular') l.sort((a, b) => b.likes + b.views - (a.likes + a.views));
    if (S.msort === 'cheap') l.sort((a, b) => a.price - b.price);
    return l;
  };
  const MSORT = { new: '최신순', popular: '인기순', cheap: '낮은 가격순' };
  V.market = () => {
    const list = mlist(), best = POSTS.slice().sort((a, b) => b.likes * 3 + b.views - (a.likes * 3 + a.views));
    const catName = CATS.find((c) => c[0] === S.cat)[1];
    return `<section class="scr"><header class="hd"><h1>마켓</h1><button class="ib" data-act="liked" aria-label="좋아요한 도안">${ic('favorite_border')}</button>
      ${S.role === 'creator' ? `<button class="ib" data-act="newpost" aria-label="올리기">${ic('add_box')}</button>` : ''}${S.role ? `<button data-act="creator" class="avbtn">${avatar(S.nick[0] || 'S')}</button>` : ''}</header>
      <div class="body">${S.role ? `<button class="banner" data-act="liked"><i class="bic">${ic('favorite')}</i><div><b><em>좋아요·구매한</em> 도안 모음</b><small>좋아요 ${S.liked.size} · 구매 ${S.owned.size} · 터치해서 모아 보기</small></div>${ic('chevron_right', 'acc')}</button>`
        : `<div class="join"><b>${ic('storefront')}마켓 시작하기</b><div class="row"><button class="btn ghost" data-act="join" data-v="user">일반 사용자</button><button class="btn" data-act="join" data-v="creator">크리에이터</button></div></div>`}
      <div class="stitle"><h2>추천 작가</h2></div>
      <div class="hscroll"><div class="ccard lc" data-act="creator"><div class="cn">${avatar('코')}<b>${CREATOR.name}</b>${ic('chevron_right', 'mut')}</div><div class="hashes">${hash('인형·소품')}${hash('모자')}</div><button class="btn sm">도안 ${POSTS.length}개 보기</button></div></div>
      <div class="utabs">${CATS.map(([k, l]) => `<button data-act="cat" data-v="${k}" class="${S.cat === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="stitle"><h2>베스트셀러</h2></div>
      <div class="hscroll">${best.map((p, i) => `<div class="scard lc" data-act="feed" data-i="${POSTS.indexOf(p)}" data-src="all"><div class="cv"><img src="${BASE + p.th}" alt=""><i class="rk ${i < 3 ? 'top' : ''}">${i + 1}</i></div><b>${esc(p.title)}</b><small>${CREATOR.name}</small><strong>${won(p.price)}</strong></div>`).join('')}</div>
      <div class="stitle"><h2>전체 도안</h2></div>
      ${count(list.length, '개의 도안', sortBtn('msort', MSORT[S.msort]))}
      ${S.cat !== 'all' || S.msort !== 'new' ? `<div class="fsum"><div class="fr"><span>총 <em>${list.length}</em>개의 도안을 찾았어요</span><button data-act="freset">${ic('refresh')}초기화</button></div><div class="fchips">${S.cat !== 'all' ? `<button data-act="cat" data-v="all">${catName} ${ic('close')}</button>` : ''}${S.msort !== 'new' ? `<button data-act="msort-reset">${MSORT[S.msort]} ${ic('close')}</button>` : ''}</div></div>` : ''}
      ${list.length ? board(list, 'market') : emptyS('storefront', '아직 올라온 도안이 없어요')}</div>${tabbar()}</section>`;
  };

  V.feed = (t) => {
    const list = t.list;
    return `<section class="scr feed"><button class="fback" data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button>
      <div class="fscroll" id="fscroll">${list.map((p) => `<article class="fpage" data-id="${p.id}"><div class="fv"><video muted loop playsinline poster="${BASE + p.th}" data-src="${BASE + p.v}"></video><button class="ptoggle" data-act="vtoggle" aria-label="재생/멈춤"></button></div>
        <div class="fbot"><div class="fwho"><button data-act="creator">${avatar('코')}</button><div><b>${CREATOR.name}</b><small>${esc(p.title)}</small></div>
        <button class="rail ${S.liked.has(p.id) ? 'lk' : ''}" data-act="like" data-id="${p.id}">${ic(S.liked.has(p.id) ? 'favorite' : 'favorite_border')}<span>${p.likes + (S.liked.has(p.id) ? 1 : 0)}</span></button></div>
        <button class="buy ${S.owned.has(p.id) ? 'own' : ''}" data-act="buy" data-id="${p.id}">${ic(S.owned.has(p.id) ? 'description' : 'shopping_bag')}${S.owned.has(p.id) ? '구매한 도안 보기' : '도안 구매하기 · ' + won(p.price)}</button></div></article>`).join('')}</div></section>`;
  };

  V.creator = (t) => {
    const list = POSTS.filter((p) => !p.mine || S.role === 'creator'), likes = list.reduce((a, p) => a + p.likes, 0), views = list.reduce((a, p) => a + p.views, 0);
    const me = t.me;
    return `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">${me ? esc(S.nick || '내 프로필') : CREATOR.name}</b></header><div class="body">
      <div class="prof"><span class="avatar big">${me ? esc((S.nick || 'S')[0]) : '코'}</span><div class="stats"><div><b>${list.length}</b>게시물</div><div><b>${likes}</b>좋아요</div><div><b>${views}</b>조회</div></div></div>
      <div class="pbio"><b>${me ? esc(S.nick || '나') : CREATOR.name}</b> <span class="tag">${me && S.role !== 'creator' ? '일반 사용자' : '크리에이터'}</span><p>${me ? '프로필을 편집해 소개를 적어 보세요.' : CREATOR.bio}</p></div>
      <div class="pgrid">${list.map((p, i) => `<div data-act="feed" data-i="${i}" data-src="creator"><img src="${BASE + p.th}" alt=""><em>${ic('play_arrow')}${p.views}</em></div>`).join('')}</div></div></section>`;
  };

  V.liked = () => {
    const ids = [...S.liked], owned = [...S.owned];
    const l = (t) => (t.length ? board(t.map(post), 'liked') : emptyS('favorite_border', '아직 좋아요한 도안이 없어요', '하트를 누른 도안이 여기에 모여요'));
    return `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">내 도안 모음</b></header>
      <div class="tabs3 ul"><button class="on" data-act="lk-tab" data-v="0">좋아요 ${ids.length}</button><button data-act="lk-tab" data-v="1">구매함 ${owned.length}</button></div><div class="body" id="lkbody">${l(ids)}</div></section>`;
  };

  V.me = () => {
    const root = top().s === 'root';
    return `<section class="scr">${root ? '<header class="hd"><h1>프로필</h1></header>' : `<header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">내 정보</b></header>`}<div class="body">
    <div class="acct lc">${avatar()}<div><b>시안 사용자</b><small>sample@coordi.dev · Google</small></div></div>
    <h3 class="sec sm">마켓·Pro</h3><div class="grp"><button data-act="pro"><i class="crown sm ${S.pro ? 'on' : ''}">${crown}</i><span>코디 Pro</span><small>${S.pro ? '이용 중' : '시작하기'}</small>${ic('chevron_right', 'mut')}</button>
      <button data-act="liked">${ic('favorite_border')}<span>좋아요·구매한 도안</span>${ic('chevron_right', 'mut')}</button>
      ${S.role === 'creator' ? `<button data-act="seller">${ic('monitoring')}<span>판매자 센터</span>${ic('chevron_right', 'mut')}</button>` : ''}
      <button data-act="profset">${ic('storefront')}<span>마켓 프로필</span><small>${S.role ? (S.role === 'creator' ? '크리에이터' : '일반 사용자') : '시작하기'}</small>${ic('chevron_right', 'mut')}</button></div>
    <h3 class="sec sm">정보</h3><div class="grp"><button data-act="inq">${ic('chat_bubble_outline')}<span>문의하기</span>${S.inq.some((q) => q.unread) ? '<b class="newb">새 답변</b>' : ''}${ic('chevron_right', 'mut')}</button>
      <button data-act="toast" data-t="개인정보 처리방침은 coordi.dev에서 열려요">${ic('shield')}<span>개인정보 처리방침</span>${ic('chevron_right', 'mut')}</button><div class="plain"><span>버전</span><small>1.3.0</small></div></div>
    <div class="grp"><button data-act="logout"><span class="red">로그아웃</span></button></div></div>${root ? tabbar() : ''}</section>`;
  };

  V.inq = () => `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">문의하기</b><button class="ib" data-act="newinq" aria-label="새 문의">${ic('edit')}</button></header><div class="body">
    ${S.inq.length ? count(S.inq.length, '건의 문의') + S.inq.map((q) => `<button class="qcard lc" data-act="thread" data-id="${q.id}"><div><b>${ic('assignment')}${esc(q.subject)}${q.unread ? '<i class="dot s"></i>' : ''}</b><small>${q.cat} · 12월 7일 (월) 오후 2:10</small></div>${pill(q.status, q.status === '답변 완료' ? 'ok' : 'mut')}</button>`).join('')
      : emptyS('chat_bubble_outline', '아직 남긴 문의가 없어요', '궁금한 점이나 불편한 점을 남겨 주세요.')}</div></section>`;
  V.thread = (t) => {
    const q = S.inq.find((x) => x.id === t.id);
    const team = `<span class="tav">${ic('support_agent')}</span>`;
    return `<section class="scr chat"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button>${team}<b class="vt">운영팀</b></header>
      <div class="sheetbody"><div class="topic lc">${ic('assignment_turned_in')}<b>${esc(q.subject)}</b>${pill(q.status, q.status === '답변 완료' ? 'ok' : 'mut')}</div>
      <div class="thread" id="thread"><div class="dayl"><span>2026년 12월 7일 월요일</span></div><div class="sysl">${ic('campaign')}문의가 접수됐어요. 답변이 오면 알려 드릴게요.</div>
      ${q.msgs.map(([w, m]) => w === 'a' ? `<div class="m a">${team}<div><small><b>운영팀</b> 오후 2:14</small><p>${esc(m)}</p></div></div>` : `<div class="m u"><small>오후 2:10 <b>나</b></small><p>${esc(m)}</p></div>`).join('')}</div></div>
      <form class="reply pillin" data-form="reply" data-id="${q.id}"><input name="t" placeholder="메시지를 입력해 주세요" autocomplete="off"><button class="send" aria-label="보내기">${ic('send')}</button></form></section>`;
  };
  V.newinq = () => `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">새 문의</b></header><form class="body form" data-form="newinq" id="niq">
    ${ftitle('문의 종류', true)}<div class="tiles">${['일반 문의', '오류 신고', '결제·Pro', '마켓·크리에이터', '계정'].map((c, i) => `<label class="tl"><input type="radio" name="cat" value="${c}" ${i ? '' : 'checked'}><span>${c}</span></label>`).join('')}</div>
    ${ftitle('제목', true)}<input name="s" placeholder="예: 결제했는데 도안이 안 열려요" required maxlength="60">
    ${ftitle('내용', true)}<div class="soft">${notes(['기기 모델과 앱 버전을 함께 적어 주시면 더 빨리 도와드릴 수 있어요.', '보통 영업일 기준 2~3일 안에 답변해요.'])}</div><textarea name="b" rows="6" placeholder="내용을 자세히 적어 주세요" required></textarea></form>
    <footer class="bbar"><button class="btn" form="niq">문의 보내기</button></footer></section>`;
  V.newpost = () => {
    const st = S.upStep, steps = ['사진·영상', '도안 정보', '판매 파일'];
    const bar = `<div class="stepbar">${steps.map((l, i) => `<div class="${i <= st ? 'on' : ''} ${i === st ? 'cur' : ''}"><span>${i + 1}. ${l}</span><i></i></div>`).join('')}</div>`;
    const pages = [
      `${ftitle('상품 사진', true, '1~4장, 첫 장이 표지가 돼요')}<div class="photos"><button type="button" class="addph" data-act="toast" data-t="사진 고르기는 앱에서 열려요">${ic('add_photo_alternate')}<small>${S.photo ? 1 : 0}/4</small></button>${S.photo ? `<div class="ph"><img src="${BASE + POSTS[2].th}" alt=""><u>표지</u></div>` : ''}</div>
       ${ftitle('영상', false)}<div class="segt"><span class="on">동영상 파일</span><span>틱톡·유튜브 링크</span></div>
       <button type="button" class="drop" data-act="pickvideo">${ic('movie')}<b id="vname">뜨는 모습을 담은 영상을 올려 주세요</b><small>또는</small><span class="dbtn">${ic('add')}동영상 고르기</span></button><p class="fh">영상은 500MB까지 올릴 수 있어요</p>`,
      `${ftitle('도안 이름', true)}<input name="t" maxlength="40" placeholder="예: 가을 라글란 스웨터" value="${esc(S.upTitle || '')}" data-keep="upTitle"><p class="fh">짧고 분명할수록 잘 찾아져요</p>
       ${ftitle('가격', true, '0원이면 무료로 나눠요')}<input name="p" type="number" value="${S.upPrice ?? 3000}" min="0" step="100" data-keep="upPrice">
       ${ftitle('종류', true)}<div class="tiles">${CATS.slice(1).map(([k, l]) => tile(l, (S.upCat || 'top') === k, 'upcat', k)).join('')}</div>
       ${ftitle('난이도', true)}<div class="tiles">${['입문', '초급', '중급', '고급'].map((l) => tile(l, (S.upDiff || '초급') === l, 'updiff', l)).join('')}</div>
       ${ftitle('소개', true)}<div class="soft">${notes(['구매 전에 모두에게 공개돼요.', '완성 크기, 필요한 실 양, 도안 구성을 적으면 구매에 도움이 돼요.'])}</div><textarea rows="5" maxlength="1000" placeholder="완성 크기, 필요한 실 양, 도안 구성 등"></textarea>`,
      `${ftitle('도안 PDF', false, '구매한 사람에게만 전달돼요')}<button type="button" class="drop" data-act="pickpdf">${ic('picture_as_pdf')}<b id="pname">판매할 도안 PDF (60MB까지)</b><small>또는</small><span class="dbtn">${ic('add')}파일 고르기</span></button>
       <div class="soft sum"><small>도안 이름</small><b>${esc(S.upTitle || '—')}</b><small>종류 · 난이도</small><b>${CATS.find((c) => c[0] === (S.upCat || 'top'))[1]} · ${S.upDiff || '초급'}</b></div>
       <div class="total"><b>판매 가격</b><strong>${won(+(S.upPrice ?? 3000))}</strong></div>${notes(['직접 만든 영상과 도안만 올려 주세요.', '신고되거나 운영 정책에 맞지 않으면 숨김 처리될 수 있어요.', '판매 대금은 스토어·플랫폼 수수료를 뺀 금액으로 매달 정산돼요.'])}`,
    ];
    return `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">영상·도안 올리기</b></header>${bar}
      <div class="body form">${pages[st]}</div>${bottom(st < 2 ? '다음' : '마켓에 올리기', 'upnext', st ? '이전' : '', 'upprev')}</section>`;
  };

  V.profset = () => {
    const c = S.role === 'creator' || S.pendingRole === 'creator', role = S.pendingRole || S.role || 'user';
    const done = [(S.nick || '').length >= 2, !!S.bio, (S.ints || []).length > 0, true].filter(Boolean).length / 4;
    return `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">마켓 프로필</b></header>
      <div class="comp lc"><div><i class="ms">auto_awesome</i><b>프로필 완성도</b><em>${Math.round(done * 100)}%</em></div><span class="bar acc"><i style="width:${done * 100}%"></i></span></div>
      <div class="body form">${ftitle('어떻게 이용하실 건가요?')}
      <div class="roles"><button class="role ${role === 'user' ? 'on' : ''}" data-act="role" data-v="user"><b>${ic('favorite_border')}일반 사용자</b><small>도안을 보고 살 거예요</small></button><button class="role ${role === 'creator' ? 'on' : ''}" data-act="role" data-v="creator"><b>${ic('videocam')}크리에이터</b><small>도안을 올려 팔 거예요</small></button></div>
      <p class="fh">일반 사용자로 시작해도 나중에 크리에이터로 바꿀 수 있어요.</p>
      ${ftitle(role === 'creator' ? '크리에이터 이름 (공방·채널명)' : '닉네임', true)}<input id="nick" maxlength="20" placeholder="2~20자" value="${esc(S.nick || '')}">
      ${ftitle('뜨개 실력', true)}<div class="tiles">${['입문', '초급', '중급', '고급'].map((l) => tile(l, (S.lvl || '초급') === l, 'lvl', l)).join('')}</div>
      ${ftitle('관심 있는 작품', undefined, '여러 개 고를 수 있어요')}<div class="tiles">${CATS.slice(1).map(([k, l]) => tile(l, (S.ints || []).includes(k), 'int', k)).join('')}</div>
      <div class="agree"><button class="all" data-act="agree-all"><i class="sq ${S.ag1 && S.ag2 ? 'on' : ''}">${ic('check')}</i><b>모두 동의해요</b></button><div class="abox">
        ${role === 'creator' ? `<button data-act="ag" data-v="ag1"><i class="sq ${S.ag1 ? 'on' : ''}">${ic('check')}</i><span>직접 만든 영상과 도안만 올리고, 다른 사람의 저작권을 침해하지 않을게요</span><em>필수</em></button>` : ''}
        <button data-act="ag" data-v="ag2"><i class="sq ${S.ag2 ? 'on' : ''}">${ic('check')}</i><span>새 도안·이벤트 소식 받기</span><em class="o">선택</em></button></div></div></div>
      ${bottom('프로필 저장하기', 'saveprof2')}</section>`;
  };

  V.seller = () => `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">판매자 센터</b></header><div class="body">
    <div class="bal"><small>정산 예정 금액</small><strong>₩12,340</strong><p>지금까지 받은 금액 ₩48,200</p><button data-act="toast" data-t="정산 계좌를 관리해요">정산 계좌 관리 ${ic('chevron_right')}</button></div>
    <div class="kpis lc"><div><small>판매</small><b>9</b></div><div><small>매출</small><b>₩31,500</b></div><div><small>조회</small><b>412</b></div><div><small>좋아요</small><b>37</b></div></div>
    <div class="stitle"><h2>월별 정산 내역</h2><button class="ddbox" data-act="toast" data-t="전체 · 지급 예정 · 지급 완료 · 이월 · 집계 중">전체 ${ic('keyboard_arrow_down')}</button></div>
    ${[['집계 중', 'mut', '2026.12', '₩12,340', '3건 판매 · 매출 ₩10,500'], ['지급 완료', 'ok', '2026.11', '₩26,100', '5건 판매 · 매출 ₩17,500']].map(([b, c, m, a, d]) => `<div class="hist lc"><div><i class="tb ${c}">${b}</i><small>${m}</small></div><strong>${a}</strong><p>${d}</p></div>`).join('')}
    <div class="soft">${notes(['판매가에서 부가세(10%)를 빼고, 스토어 수수료 15%와 코디 수수료 10%를 뺀 금액이 정산 대상이에요.', '매달 15일에 지난달까지의 금액을 입금해요. ₩10,000 미만이면 다음 달로 이월돼요.'])}</div></div></section>`;

  // ---------- sheets ----------
  const PLANS = [['yearly', '1년 구독', 14990, 36000, '58% 파격 할인 · 월 약 1,249원'], ['monthly', '월 구독', 3000, 3000, '매월 자동 갱신']];
  function proSheet() {
    const pl = PLANS.find((p) => p[0] === S.plan), disc = S.coupon ? Math.round(pl[2] * 0.2 / 10) * 10 : 0, total = pl[2] - disc;
    sheet(`<div class="cs pro"><h3><i class="crown on">${crown}</i>도안 보관함</h3><p class="mut">5 GB 백업 · 폴더별 ZIP 내보내기</p>
      ${PLANS.map(([k, l, pr, list, sub]) => `<button class="plan ${S.plan === k ? 'on' : ''}" data-act="plan" data-v="${k}"><i class="rd"></i><span><b>${l}</b>${list > pr ? `<s style="text-decoration-color:#e22d3e;text-decoration-thickness:2px">${won(list)}</s>` : ''}${sub ? `<small>${sub}</small>` : ''}</span><strong>${won(pr)}</strong></button>`).join('')}
      <div class="soft cpn"><b>쿠폰 등록하기</b><input id="cpn" placeholder="쿠폰 코드를 입력해 주세요" value="${S.coupon || ''}"><button class="btn wide" data-act="coupon">등록</button></div>
      ${S.coupon ? `<div class="ticket"><b>할인 쿠폰</b><em>20% 할인</em><small>${esc(S.coupon)} · 다음 결제에 적용돼요</small><button class="btn ghost" data-act="coupon-off">사용 취소</button></div>` : ''}
      ${notes(['쿠폰은 한 계정에서 한 번만 쓸 수 있어요.', '할인 쿠폰은 다음 결제 한 번에 적용돼요.'])}
      <div class="sumr"><div><span>${S.plan === 'yearly' ? '월 3,000원 × 12개월' : '상품 금액'}</span><b>${won(pl[3])}</b></div><div><span>할인</span><b class="acc">− ${won(pl[3] - total)}</b></div><div class="tot"><span>총 결제 금액</span><b>${won(total)}</b></div></div>
      <button class="btn wide pro" data-act="probuy">${S.plan === 'yearly' ? '1년 구독하기' : '월 구독하기'}</button><small class="mut c">테스트 모드: 실제 결제는 일어나지 않아요.</small></div>`);
  }
  function buySheet(id) {
    const p = post(id), own = S.owned.has(id), rows = [['난이도', p.diff], ['종류', CATS.find((c) => c[0] === p.cat)[1]], ['실', p.yarn], ['바늘', p.needle], ['게이지', p.gauge], ['사이즈', p.size], ['도안', `PDF ${p.pages}쪽`]];
    sheet(`<div class="bs"><div class="bimgs"><img src="${BASE + p.th}" alt=""></div><h2>${esc(p.title)}</h2><div class="bm">${avatar('코')}<span>${CREATOR.name}</span><b>${won(p.price)}</b></div>
      <table>${rows.map(([a, b]) => `<tr><th>${a}</th><td>${esc(b)}</td></tr>`).join('')}</table><p class="desc">마켓 화면 테스트용 가상 도안이에요. 실제 판매 상품이 아니에요.</p><p class="tags">${p.tags.map((t) => '#' + t).join(' ')}</p>
      <button class="btn wide ${own ? 'own' : ''}" data-act="${own ? 'addpat' : 'pay'}" data-id="${id}">${own ? '내 도안에 넣고 열기' : p.price ? won(p.price) + ' 결제하기' : '무료로 받기'}</button></div>`);
  }
  function slotSheet() {
    sheet(`<div class="cs"><h3>무료 도안 ${FREE}개를 다 썼어요</h3><p class="mut">Pro로 바꾸면 도안을 제한 없이 올릴 수 있어요. 기존 도안을 지워도 돼요.</p><button class="btn wide pro" data-act="pro">${crown} Pro 알아보기</button></div>`);
  }

  // ---------- actions ----------
  function addPattern(name) {
    S.patterns.unshift({ id: 'p' + ++S.seq, name, cols: 24, rows: 30, done: 0, last: '' });
    return S.patterns[0];
  }
  function tryAdd(name, thenOpen) {
    if (S.patterns.length >= slots()) { slotSheet(); return; }
    const p = addPattern(name); sheet(''); toast('도안을 추가했어요');
    if (thenOpen) S.stack.push({ s: 'viewer', id: p.id }); render();
  }
  function setLike(id) {
    const on = S.liked.has(id); on ? S.liked.delete(id) : S.liked.add(id);
    const q = post(id), n = q.likes + (S.liked.has(id) ? 1 : 0);
    $$(`.fpage[data-id="${id}"] .rail`).forEach((b) => { b.classList.toggle('lk', !on); b.innerHTML = ic(!on ? 'favorite' : 'favorite_border') + `<span>${n}</span>`; });
  }
  function needProfile(fn) { if (S.role) return fn(); S.pending = fn; sheet(`<div class="cs"><h3>마켓 프로필</h3><p class="mut">좋아요와 구매를 하려면 마켓에서 쓸 이름이 필요해요.</p><input class="inp" id="nick" placeholder="닉네임 (2~20자)" maxlength="20"><div class="row"><button class="btn ghost" data-act="saveprof" data-v="user">일반 사용자로 시작</button><button class="btn" data-act="saveprof" data-v="creator">크리에이터로 시작</button></div></div>`); }
  function playActive() {
    const sc = $('#fscroll'); if (!sc) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = $('video', e.target); if (!v) return;
      if (e.isIntersecting && e.intersectionRatio > 0.6) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else { v.pause(); }
    }), { root: sc, threshold: [0, 0.6, 1] });
    $$('.fpage', sc).forEach((p) => io.observe(p));
    const i = top().i || 0; sc.scrollTop = i * sc.clientHeight;
    sc._io = io;
  }

  const keepNick = () => { const n = $('#nick'); if (n) S.nick = n.value.trim(); };
  const keepUp = () => { $$('[data-keep]').forEach((i) => { S[i.dataset.keep] = i.value; }); };
  const A = {
    signin() { S.stack = [{ s: 'root' }]; S.tab = 'home'; render(); },
    tab(e) { S.tab = e.dataset.v; S.stack = [{ s: 'root' }]; render(); },
    hometab(e) { S.homeTab = e.dataset.v; render(); },
    cat(e) { S.cat = e.dataset.v; render(); },
    upload() { tryAdd('새 도안 ' + (S.seq - 1), true); },
    sort() { const o = ['recent', 'progress', 'name']; S.sort = o[(o.indexOf(S.sort) + 1) % 3]; render(); },
    msort() { const o = ['new', 'popular', 'cheap']; S.msort = o[(o.indexOf(S.msort) + 1) % 3]; render(); },
    'msort-reset'() { S.msort = 'new'; render(); },
    freset() { S.cat = 'all'; S.msort = 'new'; render(); },
    pro() { proSheet(); },
    plan(e) { S.plan = e.dataset.v; proSheet(); },
    coupon() { const v = ($('#cpn').value || '').trim().toUpperCase(); if (!v) return toast('쿠폰 코드를 입력해 주세요'); S.coupon = v; proSheet(); toast('20% 할인이 적용됐어요 (다음 결제)'); },
    'coupon-off'() { S.coupon = null; proSheet(); },
    probuy() { S.pro = true; S.coupon = null; sheet(''); toast('Pro가 시작됐어요 (테스트)'); render(); },
    seller() { S.stack.push({ s: 'seller' }); render(); },
    profset() { S.pendingRole = null; S.stack.push({ s: 'profset' }); render(); },
    role(e) { S.pendingRole = e.dataset.v; keepNick(); render(); },
    lvl(e) { S.lvl = e.dataset.v; keepNick(); render(); },
    int(e) { S.ints = S.ints || []; const k = e.dataset.v; S.ints = S.ints.includes(k) ? S.ints.filter((x) => x !== k) : [...S.ints, k]; keepNick(); render(); },
    ag(e) { S[e.dataset.v] = !S[e.dataset.v]; keepNick(); render(); },
    'agree-all'() { const on = !(S.ag1 && S.ag2); S.ag1 = on; S.ag2 = on; keepNick(); render(); },
    saveprof2() { keepNick(); if ((S.nick || '').length < 2) return toast('닉네임을 2자 이상 적어 주세요'); const r = S.pendingRole || S.role || 'user'; if (r === 'creator' && !S.ag1) return toast('크리에이터 약관에 동의해 주세요'); S.role = r; S.pendingRole = null; S.stack.pop(); render(); toast('프로필을 저장했어요'); },
    upcat(e) { keepUp(); S.upCat = e.dataset.v; render(); },
    updiff(e) { keepUp(); S.upDiff = e.dataset.v; render(); },
    upnext() { keepUp(); if (S.upStep === 0 && !S.photo) { S.photo = true; render(); return toast('표지 사진을 한 장 넣었어요 (예시)'); } if (S.upStep === 1 && !(S.upTitle || '').trim()) return toast('도안 이름을 입력해 주세요'); if (S.upStep < 2) { S.upStep++; render(); return; } FORMS.newpost(); },
    upprev() { keepUp(); S.upStep = Math.max(0, S.upStep - 1); render(); },
    open(e) { S.stack.push({ s: 'viewer', id: e.dataset.id }); render(); },
    back() { if (S.stack.length > 1) S.stack.pop(); render(); },
    done() { const p = pattern(top().id); if (p.done < p.rows) { p.done++; p.last = '방금'; render(); if (p.done === p.rows) toast('도안을 완성했어요! 🎉'); } },
    undo() { const p = pattern(top().id); if (p.done > 0) { p.done--; render(); } },
    count() { S.count = !S.count; $('#app').classList.toggle('counting', S.count); render(); toast(S.count ? '코/단 세기: 줄을 눌러 세어 보세요' : '코/단 세기를 껐어요'); },
    pen() { toast('필기: 펜·형광펜·지우개는 앱에서 써 볼 수 있어요'); },
    more() { toast('더보기: 메모·이름 바꾸기·완성 표시·삭제'); },
    rescan() { toast('이 쪽에서 차트를 다시 찾는 중…'); },
    pages() { toast('페이지 목록은 앱에서 열려요'); },
    'del-ask'(e) { dialog('도안을 지울까요?', `${esc(pattern(e.dataset.id).name)}의 진행 기록도 함께 지워져요.`, '삭제', 'del', `data-id="${e.dataset.id}"`); },
    del(e) { S.patterns = S.patterns.filter((p) => p.id !== e.dataset.id); const then = e.dataset.then; sheet(''); render(); if (then && S.patterns.length < slots()) { const [n, o] = then.split('|'); tryAdd(n, o === '1'); } else toast('지웠어요'); },

    feed(e) {
      const key = e.dataset.src, i = +e.dataset.i;
      const list = key === 'liked' ? [...S.liked].map(post) : key === 'creator' || key === 'market' ? (key === 'market' ? POSTS.filter((p) => S.cat === 'all' || p.cat === S.cat) : POSTS) : POSTS;
      S.stack.push({ s: 'feed', list, i }); render();
    },
    like(e) { needProfile(() => setLike(e.dataset.id)); },
    buy(e) { buySheet(e.dataset.id); },
    pay(e) { needProfile(() => { const p = post(e.dataset.id); if (!p.price) { S.owned.add(p.id); buySheet(p.id); return; } dialog('결제 확인', `${esc(p.title)} · ${won(p.price)}<br><br>테스트 결제예요. 실제로 돈이 나가지 않아요.`, '결제하기', 'paid', `data-id="${p.id}"`); }); },
    paid(e) { S.owned.add(e.dataset.id); toast('도안을 구매했어요'); buySheet(e.dataset.id); $$(`.fpage[data-id="${e.dataset.id}"] .buy`).forEach((b) => { b.classList.add('own'); b.innerHTML = ic('description') + '구매한 도안 보기'; }); },
    addpat(e) { const p = post(e.dataset.id); sheet(''); S.stack = [{ s: 'root' }]; S.tab = 'home'; tryAdd(p.title.replace('[샘플] ', ''), true); },
    vtoggle(e) { const v = e.target.closest('.fv').querySelector('video'); v.paused ? v.play() : v.pause(); },
    creator() { S.stack.push({ s: 'creator' }); render(); },
    'creator-me'() { needProfile(() => { S.stack.push({ s: 'creator', me: true }); render(); }); },
    liked() { needProfile(() => { S.stack.push({ s: 'liked' }); render(); }); },
    'lk-tab'(e) { $$('.tabs3 button').forEach((b) => b.classList.toggle('on', b === e.target.closest('button'))); const ids = e.dataset.v === '0' ? [...S.liked] : [...S.owned]; $('#lkbody').innerHTML = ids.length ? board(ids.map(post), 'liked') : emptyS(e.dataset.v === '0' ? 'favorite_border' : 'shopping_bag', e.dataset.v === '0' ? '아직 좋아요한 도안이 없어요' : '아직 구매한 도안이 없어요'); },
    join(e) { S.pendingRole = e.dataset.v; S.stack.push({ s: 'profset' }); render(); },
    saveprof(e) { const n = ($('#nick').value || '').trim(); if (n.length < 2) return toast('닉네임을 2자 이상 적어 주세요'); S.role = e.dataset.v || S.pendingRole || 'user'; S.nick = n; sheet(''); toast(S.role === 'creator' ? '크리에이터로 시작했어요' : '일반 사용자로 시작했어요'); const f = S.pending; S.pending = null; render(); f && f(); },
    me() { S.tab = 'me'; S.stack = [{ s: 'root' }]; render(); },
    inq() { S.stack.push({ s: 'inq' }); render(); },
    newinq() { S.stack.push({ s: 'newinq' }); render(); },
    thread(e) { const q = S.inq.find((x) => x.id === +e.dataset.id); q.unread = false; S.stack.push({ s: 'thread', id: q.id }); render(); },
    newpost() { S.upStep = 0; S.photo = false; S.upTitle = ''; S.stack.push({ s: 'newpost' }); render(); },
    pickvideo() { $('#vname').textContent = '✓ 뜨개질_영상.mp4 (12.4MB)'; },
    pickpdf() { $('#pname').textContent = '✓ 도안.pdf (2.1MB)'; },
    logout() { S.stack = [{ s: 'login' }]; render(); },
    toast(e) { toast(e.dataset.t); },
    'sheet-close'() { sheet(''); },
  };
  const FORMS = {
    reply(f) { const t = f.t.value.trim(); if (!t) return; const q = S.inq.find((x) => x.id === +f.dataset.id); q.msgs.push(['u', t]); q.status = '답변 대기'; render(); },
    newinq(f) {
      const q = { id: ++S.seq, cat: f.cat.value, subject: f.s.value, status: '답변 대기', unread: false, msgs: [['u', f.b.value]] };
      S.inq.unshift(q); S.stack.pop(); S.stack.push({ s: 'thread', id: q.id }); render(); toast('문의를 보냈어요');
      setTimeout(() => { q.msgs.push(['a', '안녕하세요, 운영팀입니다. 문의 주셔서 감사해요. 확인하고 곧 답변드릴게요.']); q.status = '답변 완료'; q.unread = top().s !== 'thread' || top().id !== q.id; if (top().s === 'thread' && top().id === q.id) render(); else { render(); toast('새 답변이 도착했어요'); } }, 2500);
    },
    newpost() { const p = { id: 'u' + ++S.seq, title: S.upTitle || '새 도안', price: +(S.upPrice ?? 3000) || 0, cat: S.upCat || 'top', diff: '초급', yarn: '-', needle: '-', gauge: '-', size: '-', pages: 4, tags: ['새글'], likes: 0, views: 0, v: POSTS[2].v, th: POSTS[2].th, up: true, mine: true }; POSTS.unshift(p); S.stack.pop(); S.tab = 'market'; S.stack = [{ s: 'root' }]; render(); toast('마켓에 올렸어요'); },
  };

  // ---------- render ----------
  // history of screens (stack + tab), so the admin page can offer back / forward
  const H = { list: [], i: -1 };
  const snap = () => JSON.stringify({ stack: S.stack, tab: S.tab });
  function track() {
    const cur = snap();
    if (H.list[H.i] !== cur) { H.list = H.list.slice(0, H.i + 1); H.list.push(cur); H.i = H.list.length - 1; }
    try { parent.postMessage({ coordiProto: 'nav', back: H.i > 0, fwd: H.i < H.list.length - 1 }, '*'); } catch (e) { /* standalone */ }
  }
  function go(d) {
    const j = H.i + d; if (j < 0 || j >= H.list.length) return;
    H.i = j; const v = JSON.parse(H.list[j]); S.stack = v.stack; S.tab = v.tab; sheet(''); render();
  }
  window.__protoNav = { back: () => go(-1), forward: () => go(1) };
  function render() {
    track();
    const t = top(); let s = t.s;
    if (s === 'root') s = S.tab;
    if (s === 'feed') { const sc = $('#fscroll'); if (sc && sc._io) sc._io.disconnect(); }
    $('#app').innerHTML = V[s](t);
    $('#app').dataset.screen = s;
    if (s === 'feed') playActive();
    const th = $('#thread'); if (th) th.scrollTop = th.scrollHeight;
    $$('video').forEach((v) => { if (s !== 'feed') v.pause(); });
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const name = el.dataset.act;
    if (A[name]) A[name]({ dataset: el.dataset, target: e.target });
  });
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); FORMS[f.dataset.form](f); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(''); });

  render();

  // inside the admin page the whole 440 x 800 screen is shown at once, scaled down to the frame
  if (document.body.classList.contains('embed') || /[?&]embed=1/.test(location.search)) {
    const wrap = document.querySelector('.stage-wrap'), stage = $('#stage');
    const fit = () => {
      const k = Math.min(1, (innerHeight - 20) / 800, innerWidth / 440);
      stage.style.transform = `scale(${k})`;
      wrap.style.height = `${Math.ceil(800 * k + 20)}px`;
    };
    fit(); addEventListener('resize', fit);
  }
})();
