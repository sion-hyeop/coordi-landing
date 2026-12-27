// 사용자별 현황: views, likes and purchases per user joined with profiles, totals, creator sales,
// and one user's activity in detail.
import { html, raw, num, won, date, dateTime, ago, badge, roleBadge, ROLE, SELLER, loading, empty, errorBox, pager, bindSort,
  icon, shortId, toast, $, $$ } from '../ui.js';
import { ms, dropTest, isTestProfile } from '../data.js';
import { forgetPeople } from './people.js';

const PAGE = 15;
const state = { q: '', role: 'all', page: 1, sort: { key: null, dir: -1 }, csort: { key: null, dir: -1 } };
let cache = null; // {at, inc, data}

async function getAll(api, force, inc = false) {
  if (!force && cache && cache.inc === inc && Date.now() - cache.at < 60000) return cache.data;
  const raw0 = await api.listAll();
  cache = { at: Date.now(), inc, data: aggregate(dropTest(raw0, inc)) };
  return cache.data;
}

// A subscription belongs to the app, not to the market: what is paid for one is no purchase here.
function aggregate({ profiles, likes, views, purchases: all, posts }) {
  const purchases = all.filter((p) => p.kind !== 'subscription');
  const users = new Map();
  const u = (uid) => {
    if (!users.has(uid)) users.set(uid, { uid, profile: null, views: 0, viewPosts: 0, likes: 0, purchases: 0, spend: 0, last: 0 });
    return users.get(uid);
  };
  profiles.forEach((p) => { u(p.id).profile = p; });
  views.forEach((v) => { const x = u(v.uid); x.views += v.count || 0; x.viewPosts += 1; x.last = Math.max(x.last, ms(v.lastAt)); });
  likes.forEach((l) => { const x = u(l.uid); x.likes += 1; x.last = Math.max(x.last, ms(l.at)); });
  purchases.forEach((p) => { const x = u(p.uid); x.purchases += 1; x.spend += p.price || 0; x.last = Math.max(x.last, ms(p.at)); });
  const list = [...users.values()].map((x) => ({ ...x, name: x.profile?.nickname || '', role: x.profile?.role || '', joined: ms(x.profile?.createdAt) }));

  const creators = new Map();
  const c = (uid) => {
    if (!creators.has(uid)) creators.set(uid, { uid, posts: 0, likes: 0, views: 0, sales: 0, revenue: 0 });
    return creators.get(uid);
  };
  posts.forEach((p) => { if (!p.creatorUid) return; const x = c(p.creatorUid); x.posts += 1; x.likes += p.likeCount || 0; x.views += p.viewCount || 0; });
  purchases.filter((p) => p.kind === 'pattern' && p.creatorUid).forEach((p) => { const x = c(p.creatorUid); x.sales += 1; x.revenue += p.price || 0; });
  const names = Object.fromEntries(profiles.map((p) => [p.id, p.nickname]));
  posts.forEach((p) => { if (p.creatorUid && !names[p.creatorUid]) names[p.creatorUid] = p.creatorName; });
  const creatorList = [...creators.values()].map((x) => ({ ...x, name: names[x.uid] || '' }));

  const totals = {
    users: profiles.length, creators: profiles.filter((p) => p.role === 'creator').length,
    views: views.reduce((s, v) => s + (v.count || 0), 0), likes: likes.length, purchases: purchases.length,
    spend: purchases.reduce((s, p) => s + (p.price || 0), 0),
    patternSpend: purchases.filter((p) => p.kind === 'pattern').reduce((s, p) => s + (p.price || 0), 0),
  };
  return { list, creatorList, totals, profiles, likes, views, purchases, posts };
}

export function render(el, params, ctx) {
  let alive = true;
  const show = (p) => (p[0] ? detail(el, p[0], ctx, () => alive) : overview(el, ctx, () => alive));
  show(params);
  return { update: show, cleanup: () => { alive = false; } };
}

/** By the column that was chosen, or by the table's own one, the highest first. */
function sorter(chosen, own) {
  const s = chosen.key ? chosen : { key: own, dir: -1 };
  return (a, b) => {
    const va = a[s.key], vb = b[s.key];
    if (typeof va === 'string' || typeof vb === 'string') return String(va || '').localeCompare(String(vb || ''), 'ko') * s.dir;
    return ((va || 0) - (vb || 0)) * s.dir;
  };
}

async function overview(el, ctx, alive, force = false) {
  ctx.setHead({ title: '사용자별 현황', desc: ctx.route.desc, crumbs: [['사용자별 현황']],
    actions: html`<button class="btn btn-tertiary" type="button" id="refresh">새로고침</button>` });
  $('#refresh').addEventListener('click', () => overview(el, ctx, alive, true));
  el.innerHTML = loading().s;
  let d;
  try { d = await getAll(ctx.api, force, ctx.includeTest()); } catch (e) { if (alive()) el.innerHTML = errorBox(e).s; return; }
  if (!alive()) return;
  const t = d.totals;

  el.innerHTML = html`<div class="stack">
    <div class="kpis">
      ${[['가입 사용자', t.users, '명', `크리에이터 ${num(t.creators)}명`], ['게시물 조회', t.views, '회', '사용자별 조회 합계'],
        ['좋아요', t.likes, '개', '누른 좋아요 수'], ['구매', t.purchases, '건', '도안 + 버튼'],
      ].map(([l, v, u, h]) => html`<div class="kpi"><span class="label">${l}</span><span class="value">${num(v)}<small>${u}</small></span><span class="hint">${h}</span></div>`)}
      <div class="kpi"><span class="label">구매 금액</span><span class="value">${num(t.spend)}<small>원</small></span><span class="hint">도안 ${won(t.patternSpend)} · 테스트 결제 포함</span></div>
    </div>
    <form class="filters" id="f" role="search">
      <label class="field grow"><span class="field-label">검색어</span><span class="search">${icon('search')}<input class="input" name="q" value="${state.q}" placeholder="닉네임 또는 UID"></span></label>
      <label class="field"><span class="field-label">역할</span><select class="select" name="role">
        ${[['all', '전체'], ['creator', '크리에이터'], ['user', '일반'], ['none', '프로필 없음']].map(([v, l]) => html`<option value="${v}" ${state.role === v ? raw('selected') : ''}>${l}</option>`)}</select></label>
      <button class="btn btn-primary" style="height:44px">검색</button>
    </form>
    <section aria-labelledby="ut"><h2 id="ut" class="sr-only">사용자 목록</h2>
      <div class="tbl-top" id="top"></div><div class="tbl-wrap" id="tw"></div><div id="pg"></div></section>
    <section class="box" aria-labelledby="ct">
      <div class="box-head"><h2 id="ct">크리에이터별 판매</h2><span class="desc">도안 구매를 크리에이터별로 묶었어요</span></div>
      <div class="box-body flush tbl-wrap" id="cw"></div>
    </section>
  </div>`.s;

  const f = $('#f', el);
  f.addEventListener('submit', (e) => { e.preventDefault(); state.q = f.q.value.trim(); state.page = 1; draw(); });
  f.role.addEventListener('change', () => { state.role = f.role.value; state.page = 1; draw(); });

  function draw() {
    const q = state.q.toLowerCase();
    const rows = d.list.filter((x) => (state.role === 'all' || (state.role === 'none' ? !x.profile : x.role === state.role))
      && (!q || `${x.name} ${x.uid}`.toLowerCase().includes(q))).sort(sorter(state.sort, 'last'));
    const pages = Math.max(1, Math.ceil(rows.length / PAGE));
    state.page = Math.min(state.page, pages);
    const slice = rows.slice((state.page - 1) * PAGE, state.page * PAGE);
    const sum = (k) => rows.reduce((s, x) => s + (x[k] || 0), 0);
    $('#top', el).innerHTML = html`<span>사용자 <b>${num(rows.length)}</b>명</span><span class="muted small">제목 칸을 누르면 정렬돼요</span>`.s;
    $('#tw', el).innerHTML = html`<table class="tbl" style="min-width:900px"><caption class="sr-only">사용자별 조회, 좋아요, 구매 현황</caption>
      <thead><tr><th scope="col" class="l" data-sort="name">사용자</th><th scope="col" data-sort="role">역할</th><th scope="col" data-sort="joined">가입일</th>
        <th scope="col" data-sort="views">조회</th><th scope="col" data-sort="likes">좋아요</th><th scope="col" data-sort="purchases">구매</th>
        <th scope="col" data-sort="spend">구매 금액</th><th scope="col" data-sort="last">최근 활동</th></tr></thead>
      <tbody>${slice.length ? slice.map((x) => html`<tr class="link" data-uid="${x.uid}">
        <td class="l"><a class="title-cell" href="#/users/${encodeURIComponent(x.uid)}">${x.name || '(프로필 없음)'}</a>${x.profile?.suspended ? html` ${badge('정지', 'danger')}` : ''}${isTestProfile(x.profile) ? html` ${badge('테스트', 'gray')}` : ''}<span class="sub">${shortId(x.uid)}</span></td>
        <td>${roleBadge(x.role)}</td><td class="num">${x.joined ? date(x.joined) : '—'}</td>
        <td class="r">${num(x.views)}<span class="sub">게시물 ${num(x.viewPosts)}개</span></td><td class="r">${num(x.likes)}</td>
        <td class="r">${num(x.purchases)}</td><td class="r">${won(x.spend)}</td><td class="num nowrap">${x.last ? ago(x.last) : '—'}</td></tr>`)
      : html`<tr class="tbl-empty"><td colspan="8">${d.list.length ? empty('조건에 맞는 사용자가 없어요', '', 'search') : empty('아직 사용자 기록이 없어요', '앱에서 프로필을 만들거나 게시물을 보면 여기에 쌓여요.', 'users')}</td></tr>`}</tbody>
      ${rows.length ? html`<tfoot><tr><td class="l" colspan="3">합계 (${num(rows.length)}명)</td><td class="r">${num(sum('views'))}</td><td class="r">${num(sum('likes'))}</td>
        <td class="r">${num(sum('purchases'))}</td><td class="r">${won(sum('spend'))}</td><td></td></tr></tfoot>` : ''}</table>`.s;
    bindSort($('#tw table', el), state.sort, () => { state.page = 1; draw(); });
    $$('#tw tr.link', el).forEach((tr) => tr.addEventListener('click', (e) => { if (!e.target.closest('a')) location.hash = `#/users/${encodeURIComponent(tr.dataset.uid)}`; }));
    const pg = $('#pg', el); pg.innerHTML = '';
    pg.appendChild(pager(rows.length, state.page, PAGE, (p) => { state.page = p; draw(); }));
  }

  function drawCreators() {
    const rows = d.creatorList.slice().sort(sorter(state.csort, 'revenue'));
    $('#cw', el).innerHTML = html`<table class="tbl" style="min-width:720px"><caption class="sr-only">크리에이터별 판매</caption>
      <thead><tr><th scope="col" class="l" data-sort="name">크리에이터</th><th scope="col" data-sort="posts">게시물</th><th scope="col" data-sort="views">받은 조회</th>
        <th scope="col" data-sort="likes">받은 좋아요</th><th scope="col" data-sort="sales">판매</th><th scope="col" data-sort="revenue">판매 금액</th></tr></thead>
      <tbody>${rows.length ? rows.map((x) => html`<tr><td class="l"><a class="title-cell" href="#/users/${encodeURIComponent(x.uid)}">${x.name || '(이름 없음)'}</a><span class="sub">${shortId(x.uid)}</span></td>
        <td class="r">${num(x.posts)}</td><td class="r">${num(x.views)}</td><td class="r">${num(x.likes)}</td><td class="r">${num(x.sales)}건</td><td class="r">${won(x.revenue)}</td></tr>`)
      : html`<tr class="tbl-empty"><td colspan="6">${empty('아직 판매 기록이 없어요')}</td></tr>`}</tbody></table>`.s;
    bindSort($('#cw table', el), state.csort, drawCreators);
  }
  draw();
  drawCreators();
}

async function detail(el, uid, ctx, alive) {
  ctx.setHead({ title: '사용자 상세', crumbs: [['사용자별 현황', '#/users'], ['사용자 상세']] });
  el.innerHTML = loading().s;
  let d, priv = null, privErr = null;
  try {
    d = await getAll(ctx.api, false, true);
    try { priv = await ctx.api.getPrivate(uid); } catch (e) { privErr = e; }
  } catch (e) { if (alive()) el.innerHTML = errorBox(e).s; return; }
  if (!alive()) return;
  const me = d.list.find((x) => x.uid === uid) || { uid, profile: null, views: 0, viewPosts: 0, likes: 0, purchases: 0, spend: 0 };
  const p = me.profile || {};
  const postTitle = Object.fromEntries(d.posts.map((x) => [x.id, x.title]));
  const postLink = (id, fallback) => (postTitle[id] ? html`<a href="#/content/${encodeURIComponent(id)}">${postTitle[id]}</a>` : html`<span>${fallback || '(삭제된 게시물)'}</span>`);
  const name = p.nickname || '(프로필 없음)';
  ctx.setHead({ title: name, desc: `UID ${uid}`, crumbs: [['사용자별 현황', '#/users'], [name]],
    actions: html`${roleBadge(p.role)}${p.suspended ? badge('정지', 'danger') : ''}${me.profile && !String(uid).startsWith('sample') ? html`<label class="check"><input type="checkbox" id="isTest" ${p.test ? raw('checked') : ''}> 테스트 계정</label>` : ''}` });
  const tb = $('#isTest');
  if (tb) tb.addEventListener('change', async () => {
    try { await ctx.api.setProfileTest(uid, tb.checked); cache = null; forgetPeople(); ctx.payments.forget(); toast(tb.checked ? '테스트 계정으로 표시했어요' : '테스트 계정 표시를 풀었어요'); }
    catch (e) { tb.checked = !tb.checked; toast('저장하지 못했어요', 'err'); }
  });

  const buys = d.purchases.filter((x) => x.uid === uid).sort((a, b) => ms(b.at) - ms(a.at));
  const likes = d.likes.filter((x) => x.uid === uid).sort((a, b) => ms(b.at) - ms(a.at));
  const views = d.views.filter((x) => x.uid === uid).sort((a, b) => ms(b.lastAt) - ms(a.lastAt));
  const myPosts = d.posts.filter((x) => x.creatorUid === uid);
  const sales = d.purchases.filter((x) => x.creatorUid === uid).sort((a, b) => ms(b.at) - ms(a.at));
  const nick = Object.fromEntries(d.profiles.map((x) => [x.id, x.nickname]));
  const links = Object.entries(p.links || {}).filter(([, v]) => v);
  const table = (caption, heads, rows, cells, emptyText) => (rows.length
    ? html`<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">${caption}</caption><thead><tr>${heads.map((h, i) => html`<th scope="col" class="${i === 0 ? 'l' : ''}">${h}</th>`)}</tr></thead>
      <tbody>${rows.map((x) => html`<tr>${cells(x)}</tr>`)}</tbody></table></div>` : empty(emptyText));

  el.innerHTML = html`<a class="back-link" href="#/users">목록으로</a>
  <div class="stack">
    <dl class="stats box" style="border-radius:var(--radius);overflow:hidden">
      <div><dt>조회</dt><dd>${num(me.views)}</dd></div><div><dt>좋아요</dt><dd>${num(me.likes)}</dd></div>
      <div><dt>구매</dt><dd>${num(me.purchases)}</dd></div><div><dt>구매 금액</dt><dd>${won(me.spend)}</dd></div>
    </dl>
    <div class="cols">
      <section class="box"><div class="box-head"><h2>프로필</h2><span class="desc">마켓에 공개되는 정보</span></div>
        <div class="box-body">${me.profile ? html`<dl class="dl">
          <dt>닉네임</dt><dd>${p.nickname || '—'}</dd><dt>역할</dt><dd>${ROLE[p.role] || '—'}</dd>
          <dt>소개</dt><dd>${p.bio || html`<span class="muted">없음</span>`}</dd><dt>레벨</dt><dd>${p.level ?? '—'}</dd>
          <dt>링크</dt><dd>${links.length ? links.map(([k, v]) => html`<a href="${v}" target="_blank" rel="noopener">${k}</a> `) : html`<span class="muted">없음</span>`}</dd>
          <dt>가입일</dt><dd class="num">${dateTime(p.createdAt)}</dd><dt>수정일</dt><dd class="num">${dateTime(p.updatedAt)}</dd>
          <dt>상태</dt><dd>${p.suspended ? badge('정지', 'danger') : badge('정상', 'success')}</dd><dt>UID</dt><dd class="num small">${uid}</dd></dl>`
          : html`<p class="muted">이 사용자는 프로필을 만들지 않았어요. 활동 기록만 있어요.</p>`}</div></section>
      <section class="box"><div class="box-head"><h2>연락처 · 판매자 정보</h2><span class="desc">비공개 정보 · 운영 목적으로만 보세요</span></div>
        <div class="box-body">${privErr ? errorBox(privErr) : priv ? html`<dl class="dl">
          <dt>로그인 이메일</dt><dd>${priv.email || '—'}</dd><dt>연락 이메일</dt><dd>${priv.contactEmail || '—'}</dd>
          <dt>판매자 유형</dt><dd>${SELLER[priv.sellerType] || '—'}</dd><dt>상호</dt><dd>${priv.businessName || '—'}</dd>
          <dt>마케팅 수신</dt><dd>${priv.marketingOptIn ? '동의' : '동의 안 함'}</dd></dl>` : html`<p class="muted">등록된 비공개 정보가 없어요.</p>`}</div></section>
    </div>
    <section class="box"><div class="box-head"><h2>구매 내역</h2><span class="desc">${num(buys.length)}건</span></div>
      <div class="box-body">${table('구매 내역', ['상품', '종류', '금액', '결제', '구매 시각'], buys, (x) => html`
        <td class="l">${x.kind === 'pattern' ? postLink(x.postId, x.title) : x.title || `버튼 ${num(x.buttons)}개`}</td><td>${x.kind === 'pattern' ? '도안' : x.kind === 'subscription' ? '구독' : '버튼'}</td>
        <td class="r">${won(x.price)}</td><td>${x.method === 'test' ? badge('테스트', 'gray') : x.method}</td><td class="num">${dateTime(x.at)}</td>`, '구매 기록이 없어요')}</div></section>
    <div class="cols">
      <section class="box"><div class="box-head"><h2>좋아요</h2><span class="desc">${num(likes.length)}개</span></div>
        <div class="box-body">${table('좋아요한 게시물', ['게시물', '누른 시각'], likes, (x) => html`<td class="l">${postLink(x.postId)}</td><td class="num">${dateTime(x.at)}</td>`, '좋아요 기록이 없어요')}</div></section>
      <section class="box"><div class="box-head"><h2>조회</h2><span class="desc">게시물 ${num(views.length)}개</span></div>
        <div class="box-body">${table('조회한 게시물', ['게시물', '횟수', '마지막'], views, (x) => html`<td class="l">${postLink(x.postId)}</td><td class="r">${num(x.count)}</td><td class="num">${ago(x.lastAt)}</td>`, '조회 기록이 없어요')}</div></section>
    </div>
    ${myPosts.length || p.role === 'creator' ? html`<section class="box"><div class="box-head"><h2>올린 게시물 · 판매</h2><span class="desc">게시물 ${num(myPosts.length)}개 · 판매 ${num(sales.length)}건 · ${won(sales.reduce((s, x) => s + (x.price || 0), 0))}</span></div>
      <div class="box-body stack">
        ${table('올린 게시물', ['제목', '가격', '좋아요', '조회', '구매', '상태'], myPosts, (x) => html`<td class="l"><a href="#/content/${encodeURIComponent(x.id)}">${x.title}</a></td>
          <td class="r">${x.price ? won(x.price) : '무료'}</td><td class="r">${num(x.likeCount)}</td><td class="r">${num(x.viewCount)}</td><td class="r">${num(x.purchaseCount)}</td><td>${x.hidden ? badge('숨김', 'danger') : badge('노출', 'success')}</td>`, '올린 게시물이 없어요')}
        ${sales.length ? table('판매 내역', ['게시물', '구매자', '금액', '구매 시각'], sales, (x) => html`<td class="l">${postLink(x.postId, x.title)}</td>
          <td><a href="#/users/${encodeURIComponent(x.uid)}">${nick[x.uid] || shortId(x.uid)}</a></td><td class="r">${won(x.price)}</td><td class="num">${dateTime(x.at)}</td>`, '') : ''}
      </div></section>` : ''}
  </div>`.s;
}
