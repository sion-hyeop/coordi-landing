// Interactive prototype of the Coordi app, shared by the design variants (a/, b/, c/).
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
  const CREATOR = { name: '코어디 샘플 공방', bio: '마켓 테스트용 가상 도안이에요.' };

  const S = {
    stack: [{ s: 'login' }], tab: 'home', homeTab: 'active', cat: 'all', role: null, nick: '', buttons: 0, extra: 0, count: false,
    liked: new Set(), owned: new Set(),
    patterns: [
      { id: 'p1', name: '레몬 미튼', cols: 31, rows: 38, done: 14, last: '2시간 전' },
      { id: 'p2', name: '눈꽃 비니', cols: 35, rows: 33, done: 33, last: '3일 전' },
    ],
    inq: [{ id: 1, cat: '결제', subject: '단추가 안 들어왔어요', status: '답변 완료', unread: true, msgs: [['u', '광고를 봤는데 단추가 늘지 않았어요.'], ['a', '안녕하세요, 코어디예요. 확인해 보니 반영이 늦어졌어요. 지금은 정상으로 들어가 있어요.']] }],
    seq: 3,
  };  // ?screen=home opens signed in, on the home tab (the admin 시안 tab shows login and home side by side)
  if (/[?&]screen=home\b/.test(location.search)) S.stack = [{ s: 'root' }];

  const slots = () => FREE + S.extra;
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
    return `<nav class="tabbar"><button data-act="tab" data-v="home" class="${S.tab === 'home' ? 'on' : ''}">${ic('home')}홈</button>
      <button class="plus" data-act="upload" aria-label="PDF 도안 올리기">${ic('add')}</button>
      <button data-act="tab" data-v="market" class="${S.tab === 'market' ? 'on' : ''}">${ic('storefront')}마켓</button></nav>`;
  }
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
    const act = S.patterns.filter((p) => p.done < p.rows), dn = S.patterns.filter((p) => p.done >= p.rows);
    const list = S.homeTab === 'active' ? act : S.homeTab === 'done' ? dn : S.patterns;
    return `<section class="scr"><header class="hd"><h1>코어디</h1><button class="coinpill" data-act="coin">${coin()}<b>${S.buttons}</b></button><button data-act="me" class="avbtn">${avatar()}${S.inq.some((q) => q.unread) ? '<i class="dot"></i>' : ''}</button></header>
      <div class="body"><button class="upcard" data-act="upload"><i class="upic">${ic('upload_file')}</i><div><b>PDF 도안 올리기</b><small>차트를 찾아 단마다 체크할 수 있게 준비해요</small><em>도안 자리 ${S.patterns.length} / ${slots()}</em></div>${ic('chevron_right', 'mut')}</button>
      <h3 class="sec">내 도안</h3>
      <div class="tabs3">${[['active', '진행 중', act.length], ['done', '완성', dn.length], ['all', '전체', S.patterns.length]].map(([k, l, n]) => `<button data-act="hometab" data-v="${k}" class="${S.homeTab === k ? 'on' : ''}">${l} ${n}</button>`).join('')}</div>
      <div class="boxes">${list.length ? list.map((p) => `<div class="box" data-act="open" data-id="${p.id}"><div class="th">${chart(p.cols, p.rows, p.done, false)}</div>
        <div class="mt"><div class="t1"><b>${esc(p.name)}</b><button class="more" data-act="del-ask" data-id="${p.id}" aria-label="더보기">${ic('more_horiz')}</button></div><div class="bar ${p.done >= p.rows ? 'ok' : ''}"><i style="width:${pct(p)}%"></i></div>
        <div class="t2"><span class="${p.done >= p.rows ? 'okt' : ''}">${p.done >= p.rows ? '완성' : pct(p) + '%'}</span><small>${p.last ? '마지막 뜨개 ' + p.last : '아직 시작 전'}</small></div></div></div>`).join('') : '<p class="empty">여기에 도안이 없어요</p>'}</div></div>${tabbar()}</section>`;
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
    return `<div class="pin" data-act="feed" data-i="${i}" data-src="${list}"><div class="cv" style="aspect-ratio:1/${ratio(p)}"><img src="${BASE + p.th}" alt="" loading="lazy"><em>${ic('play_arrow')}${p.views}</em>${S.owned.has(p.id) ? '<u>구매함</u>' : ''}</div>
      <b>${esc(p.title)}</b><div class="pr"><span>${won(p.price)}</span><small class="${S.liked.has(p.id) ? 'lk' : ''}">${ic(S.liked.has(p.id) ? 'favorite' : 'favorite_border')}${p.likes + (S.liked.has(p.id) ? 1 : 0)}</small></div>
      <div class="by" data-act="creator">${avatar('코')}${CREATOR.name}</div></div>`;
  }
  function board(list, key) {
    const cols = [[], []], h = [0, 0];
    list.forEach((p, i) => { const c = h[0] <= h[1] ? 0 : 1; cols[c].push(pinTile(p, i, key)); h[c] += ratio(p) + 0.5; });
    return `<div class="pins"><div class="col">${cols[0].join('')}</div><div class="col">${cols[1].join('')}</div></div>`;
  }
  V.market = () => {
    const list = POSTS.filter((p) => S.cat === 'all' || p.cat === S.cat);
    return `<section class="scr"><header class="hd"><h1>마켓</h1><button class="ib" data-act="liked" aria-label="좋아요한 도안">${ic('favorite_border')}</button>
      ${S.role === 'creator' ? `<button class="ib" data-act="newpost" aria-label="올리기">${ic('add_box')}</button>` : ''}${S.role ? `<button data-act="creator" class="avbtn">${avatar(S.nick[0] || 'S')}</button>` : ''}</header>
      <div class="body">${S.role ? '' : `<div class="join"><b>마켓 시작하기</b><p>좋아요와 도안 구매는 일반 사용자로, 영상과 도안 판매는 크리에이터로 시작해요.</p><div class="row"><button class="btn ghost" data-act="join" data-v="user">일반 사용자</button><button class="btn" data-act="join" data-v="creator">크리에이터</button></div></div>`}
      <div class="chips">${CATS.map(([k, l]) => `<button data-act="cat" data-v="${k}" class="${S.cat === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${list.length ? board(list, 'market') : '<p class="empty">아직 올라온 영상이 없어요.</p>'}</div>${tabbar()}</section>`;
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
    const l = (t) => (t.length ? board(t.map(post), 'liked') : '<p class="empty">아직 없어요</p>');
    return `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">내 도안 모음</b></header>
      <div class="tabs3"><button class="on" data-act="lk-tab" data-v="0">좋아요 ${ids.length}</button><button data-act="lk-tab" data-v="1">구매함 ${owned.length}</button></div><div class="body" id="lkbody">${l(ids)}</div></section>`;
  };

  V.me = () => `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">내 정보</b></header><div class="body">
    <div class="acct">${avatar()}<div><b>시안 사용자</b><small>sample@coordi.dev · Google</small></div></div>
    <h3 class="sec sm">마켓·단추</h3><div class="grp"><button data-act="coin">${coin(22)}<span>내 단추</span><b>${S.buttons}</b></button>
      <button data-act="liked">${ic('favorite_border')}<span>좋아요·구매한 도안</span>${ic('chevron_right', 'mut')}</button>
      <button data-act="creator-me">${ic('storefront')}<span>마켓 프로필</span><small>${S.role ? (S.role === 'creator' ? '크리에이터' : '일반 사용자') : '시작하기'}</small>${ic('chevron_right', 'mut')}</button></div>
    <h3 class="sec sm">정보</h3><div class="grp"><button data-act="inq">${ic('chat_bubble_outline')}<span>문의하기</span>${S.inq.some((q) => q.unread) ? '<b class="newb">새 답변</b>' : ''}${ic('chevron_right', 'mut')}</button>
      <button data-act="toast" data-t="개인정보 처리방침은 앱에서 열려요">${ic('shield')}<span>개인정보 처리방침</span>${ic('chevron_right', 'mut')}</button><div class="plain"><span>버전</span><small>1.2.1</small></div></div>
    <div class="grp"><button data-act="logout"><span class="red">로그아웃</span></button></div></div></section>`;

  V.inq = () => `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">문의하기</b><button class="ib" data-act="newinq" aria-label="새 문의">${ic('edit')}</button></header><div class="body">
    ${S.inq.map((q) => `<button class="qrow" data-act="thread" data-id="${q.id}"><div><b>${esc(q.subject)}${q.unread ? '<i class="dot s"></i>' : ''}</b><small>${q.cat} · ${esc(q.msgs[q.msgs.length - 1][1])}</small></div><span class="st ${q.status === '답변 완료' ? 'ok' : ''}">${q.status}</span></button>`).join('')}</div></section>`;
  V.thread = (t) => {
    const q = S.inq.find((x) => x.id === t.id);
    return `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">${esc(q.subject)}</b></header><div class="body thread" id="thread">${q.msgs.map(([w, m]) => `<div class="m ${w}">${w === 'a' ? '<small>코어디 운영팀</small>' : ''}<p>${esc(m)}</p></div>`).join('')}</div>
      <form class="reply" data-form="reply" data-id="${q.id}"><input name="t" placeholder="추가로 남길 말" autocomplete="off"><button class="send" aria-label="보내기">${ic('send')}</button></form></section>`;
  };
  V.newinq = () => `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">새 문의</b></header><form class="body form" data-form="newinq">
    <div class="chips">${['일반 문의', '오류 신고', '결제·단추', '마켓·크리에이터', '계정'].map((c, i) => `<label class="ch"><input type="radio" name="cat" value="${c}" ${i ? '' : 'checked'}><span>${c}</span></label>`).join('')}</div>
    <input name="s" placeholder="제목" required maxlength="60"><textarea name="b" rows="7" placeholder="내용을 자세히 적어 주세요" required></textarea><button class="btn wide">보내기</button></form></section>`;
  V.newpost = () => `<section class="scr"><header class="vbar"><button data-act="back" aria-label="뒤로">${ic('arrow_back_ios_new')}</button><b class="vt">영상·도안 올리기</b></header><form class="body form" data-form="newpost">
    <label class="lbl">영상</label><div class="seg"><span class="on">동영상 파일</span><span>틱톡·유튜브 링크</span></div><button type="button" class="filebox" data-act="pickvideo">${ic('movie')}<span id="vname">동영상 고르기 (500MB까지)</span>${ic('chevron_right', 'mut')}</button>
    <label class="lbl">도안 이름</label><input name="t" required maxlength="40" placeholder="예: 체크무늬 목도리"><label class="lbl">가격 (원)</label><input name="p" type="number" value="3000" min="0" step="100">
    <label class="lbl">종류</label><div class="chips">${CATS.slice(1).map(([k, l], i) => `<label class="ch"><input type="radio" name="c" value="${k}" ${i ? '' : 'checked'}><span>${l}</span></label>`).join('')}</div>
    <label class="lbl">도안 PDF (구매자에게만 전달돼요)</label><button type="button" class="filebox" data-act="pickpdf">${ic('picture_as_pdf')}<span id="pname">PDF 고르기 (60MB까지)</span>${ic('chevron_right', 'mut')}</button>
    <button class="btn wide">올리기</button></form></section>`;

  // ---------- sheets ----------
  function coinSheet() {
    sheet(`<div class="cs"><div class="cst"><span class="cc">${coin(30)}</span><b>내 단추</b><strong>${S.buttons}</strong></div><p class="mut">도안은 ${FREE}개까지 무료예요. 그다음부터는 단추 1개로 자리를 하나씩 열어요. (지금 ${S.patterns.length} / ${slots()}자리)</p>
      <button class="opt" data-act="ad">${ic('ondemand_video')}<span>광고 보고 단추 받기</span><b>+1</b></button><h4>단추 구매</h4>${PACKS.map(([n, pr]) => `<button class="opt" data-act="pack" data-n="${n}" data-p="${pr}">${coin(22)}<span>단추 ${n}개</span><b>${won(pr)}</b></button>`).join('')}<small class="mut c">테스트 모드: 실제 결제와 광고는 아직 연결되지 않았어요.</small></div>`);
  }
  function buySheet(id) {
    const p = post(id), own = S.owned.has(id), rows = [['난이도', p.diff], ['종류', CATS.find((c) => c[0] === p.cat)[1]], ['실', p.yarn], ['바늘', p.needle], ['게이지', p.gauge], ['사이즈', p.size], ['도안', `PDF ${p.pages}쪽`]];
    sheet(`<div class="bs"><div class="bimgs"><img src="${BASE + p.th}" alt=""></div><h2>${esc(p.title)}</h2><div class="bm">${avatar('코')}<span>${CREATOR.name}</span><b>${won(p.price)}</b></div>
      <table>${rows.map(([a, b]) => `<tr><th>${a}</th><td>${esc(b)}</td></tr>`).join('')}</table><p class="desc">마켓 화면 테스트용 가상 도안이에요. 실제 판매 상품이 아니에요.</p><p class="tags">${p.tags.map((t) => '#' + t).join(' ')}</p>
      <button class="btn wide ${own ? 'own' : ''}" data-act="${own ? 'addpat' : 'pay'}" data-id="${id}">${own ? '내 도안에 넣고 열기' : p.price ? won(p.price) + ' 결제하기' : '무료로 받기'}</button></div>`);
  }
  function slotSheet(then) {
    sheet(`<div class="cs"><h3>도안 자리가 가득 찼어요</h3><p class="mut">${S.patterns.length} / ${slots()}자리를 쓰고 있어요. 단추 1개로 자리를 하나 더 열거나, 기존 도안을 지우면 새 도안을 넣을 수 있어요.</p>
      <button class="btn wide" data-act="unlock" data-then="${then}">${coin(20)} ${S.buttons >= 1 ? `단추 1개로 자리 열기 (보유 ${S.buttons})` : '단추 받기'}</button><h4>또는 기존 도안 지우기</h4>
      ${S.patterns.map((p) => `<div class="srow"><div class="th">${chart(p.cols, p.rows, p.done, false)}</div><span><b>${esc(p.name)}</b><small>${pct(p)}%</small></span><button class="ib" data-act="del" data-id="${p.id}" data-then="${then}" aria-label="삭제">${ic('delete')}</button></div>`).join('')}</div>`);
  }

  // ---------- actions ----------
  function addPattern(name) {
    S.patterns.unshift({ id: 'p' + ++S.seq, name, cols: 24, rows: 30, done: 0, last: '' });
    return S.patterns[0];
  }
  function tryAdd(name, thenOpen) {
    if (S.patterns.length >= slots()) { slotSheet(name + '|' + (thenOpen ? 1 : 0)); return; }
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

  const A = {
    signin() { S.stack = [{ s: 'root' }]; S.tab = 'home'; render(); },
    tab(e) { S.tab = e.dataset.v; S.stack = [{ s: 'root' }]; render(); },
    hometab(e) { S.homeTab = e.dataset.v; render(); },
    cat(e) { S.cat = e.dataset.v; render(); },
    upload() { tryAdd('새 도안 ' + (S.seq - 1), true); },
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
    unlock(e) { if (S.buttons < 1) return coinSheet(); S.buttons--; S.extra++; const [n, o] = e.dataset.then.split('|'); tryAdd(n, o === '1'); },
    coin() { coinSheet(); },
    ad() { sheet('<div class="cs ad"><div class="adbox">광고 자리 (테스트)</div><b id="adt">2초 뒤에 단추를 받아요</b></div>'); setTimeout(() => { S.buttons++; sheet(''); toast('단추 1개를 받았어요'); render(); }, 2000); },
    pack(e) { S.buttons += +e.dataset.n; sheet(''); toast(`단추 ${e.dataset.n}개를 받았어요 (테스트 결제)`); render(); },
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
    'lk-tab'(e) { $$('.tabs3 button').forEach((b) => b.classList.toggle('on', b === e.target.closest('button'))); const ids = e.dataset.v === '0' ? [...S.liked] : [...S.owned]; $('#lkbody').innerHTML = ids.length ? board(ids.map(post), 'liked') : '<p class="empty">아직 없어요</p>'; },
    join(e) { needProfile(() => {}); },
    saveprof(e) { const n = ($('#nick').value || '').trim(); if (n.length < 2) return toast('닉네임을 2자 이상 적어 주세요'); S.role = e.dataset.v || S.pendingRole || 'user'; S.nick = n; sheet(''); toast(S.role === 'creator' ? '크리에이터로 시작했어요' : '일반 사용자로 시작했어요'); const f = S.pending; S.pending = null; render(); f && f(); },
    me() { S.stack.push({ s: 'me' }); render(); },
    inq() { S.stack.push({ s: 'inq' }); render(); },
    newinq() { S.stack.push({ s: 'newinq' }); render(); },
    thread(e) { const q = S.inq.find((x) => x.id === +e.dataset.id); q.unread = false; S.stack.push({ s: 'thread', id: q.id }); render(); },
    newpost() { S.stack.push({ s: 'newpost' }); render(); },
    pickvideo() { $('#vname').textContent = '뜨개질_영상.mp4 (12.4MB)'; },
    pickpdf() { $('#pname').textContent = '도안.pdf (2.1MB)'; },
    logout() { S.stack = [{ s: 'login' }]; render(); },
    toast(e) { toast(e.dataset.t); },
    'sheet-close'() { sheet(''); },
  };
  const FORMS = {
    reply(f) { const t = f.t.value.trim(); if (!t) return; const q = S.inq.find((x) => x.id === +f.dataset.id); q.msgs.push(['u', t]); q.status = '답변 대기'; render(); },
    newinq(f) {
      const q = { id: ++S.seq, cat: f.cat.value, subject: f.s.value, status: '답변 대기', unread: false, msgs: [['u', f.b.value]] };
      S.inq.unshift(q); S.stack.pop(); S.stack.push({ s: 'thread', id: q.id }); render(); toast('문의를 보냈어요');
      setTimeout(() => { q.msgs.push(['a', '안녕하세요, 코어디예요. 문의 주셔서 감사해요. 확인하고 곧 답변드릴게요.']); q.status = '답변 완료'; q.unread = top().s !== 'thread' || top().id !== q.id; if (top().s === 'thread' && top().id === q.id) render(); else { render(); toast('새 답변이 도착했어요'); } }, 2500);
    },
    newpost(f) { const p = { id: 'u' + ++S.seq, title: f.t.value, price: +f.p.value || 0, cat: f.c.value, diff: '초급', yarn: '-', needle: '-', gauge: '-', size: '-', pages: 4, tags: ['새글'], likes: 0, views: 0, v: POSTS[2].v, th: POSTS[2].th, up: true, mine: true }; POSTS.unshift(p); S.stack.pop(); S.tab = 'market'; S.stack = [{ s: 'root' }]; render(); toast('마켓에 올렸어요'); },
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
