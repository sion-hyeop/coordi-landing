// 사용자별 현황 (개요): the users of the app one by one. Those who sign in by account (media Worker,
// GET /admin/people), and everybody, signed in or not, by device (Google Analytics). The two lists are not
// linked: GA is never told an account.
//
//   #/people · #/people/a/{uid} · #/people/devices · #/people/d/{device key}
import { html, raw, num, won, bytes, date, dateTime, ago, duration, badge, statusBadge, loading, empty, errorBox, pager, bindSort, icon, shortId, $, $$ } from '../ui.js';
import { lineChart } from '../charts.js';
import { ms } from '../data.js';
import { CLASSES, DAY, byClass, deviceName, fromKst, hourText, kstDay, languageNames, placeName } from '../devices.js';
import { loadGa, sampleGa, explain, RANGES, EVENT_LABEL, LOGIN_LABEL, PLATFORM_LABEL, SCREEN_LABEL } from '../ga.js';

const PAGE = 20;
const TIER = { free: '무료', welcome: '300 MB 체험', lifetime: '1 GB 평생권', plus: '5 GB 이용권' };
// what GA notes by itself while a page is open; the rest is what somebody did
const AUTOMATIC = new Set(['session_start', 'user_engagement', 'screen_view', 'page_view', 'scroll', 'first_visit']);

const filters = {
  accounts: { q: '', login: 'all', seen: 'all', page: 1, sort: { key: 'last', dir: -1 } },
  devices: { q: '', cls: 'real', login: 'all', platform: 'all', range: '28', page: 1, sort: { key: 'last', dir: -1 } },
};
let kept = null; // the accounts: {at, data}
/** To read them again after a change elsewhere (an account marked as a test account in the market's user page). */
export function forgetPeople() { kept = null; }

async function getPeople(api, force) {
  if (!force && kept && Date.now() - kept.at < 300_000) return kept.data;
  const d = await api.listPeople(), now = Date.now();
  // Rows are checked by the phone's own clock: a little ahead is now, far ahead says nothing.
  const past = (t) => (t < now + DAY ? Math.min(t, now) : 0);
  const people = d.people.map((p) => {
    const list = p.list.map((x) => ({ ...x, knitted: past(x.knitted) }));
    // The login is renewed about once an hour while the app is open, so a pattern synced since then is later news.
    return { ...p, list, knitted: Math.max(0, ...list.map((x) => x.knitted)), last: Math.max(p.seen, p.synced), title: p.name || p.nickname || p.email || '이름 없음' };
  });
  kept = { at: now, data: { ...d, people } };
  return kept.data;
}
const getDevices = (ctx, force) => (ctx.preview ? sampleGa(filters.devices.range) : loadGa(filters.devices.range, force));

export function render(el, params, ctx) {
  let turn = 0, offs = [];
  const stop = () => { offs.forEach((f) => f()); offs = []; };
  const show = ([what, id], force = false) => {
    stop();
    if (!force) window.scrollTo(0, 0); // the console does so only between the entries of its menu
    const mine = ++turn;
    const page = { el, ctx, force, on: () => mine === turn, again: (anew = false) => show([what, id], anew), off: (f) => offs.push(f) };
    if (what === 'a' && id) account(page, id);
    else if (what === 'd' && id) device(page, id);
    else if (what === 'devices') deviceList(page);
    else accountList(page);
  };
  show(params);
  return { update: show, cleanup: () => { turn = -1; stop(); } };
}

// ---------- shared by both lists ----------
function head({ ctx, again }) {
  ctx.setHead({ title: '사용자별 현황', desc: ctx.route.desc, crumbs: [['사용자별 현황']],
    actions: html`<button class="btn btn-tertiary" type="button" id="refresh">새로고침</button>` });
  $('#refresh').addEventListener('click', () => again(true));
}
const tabs = (now) => html`<nav class="tabs" aria-label="보는 방법">${[['accounts', '#/people', '로그인 사용자'], ['devices', '#/people/devices', '기기별 (비로그인 포함)']]
  .map(([k, href, label]) => html`<a href="${href}" ${k === now ? raw('aria-current="page"') : ''}>${label}</a>`)}</nav>`;
const kpi = (label, value, unit, hint) => html`<div class="kpi"><span class="label">${label}</span><span class="value">${value}<small>${unit}</small></span><span class="hint">${hint}</span></div>`;
const select = (name, label, now, options) => html`<label class="field"><span class="field-label">${label}</span><select class="select" name="${name}">
  ${options.map(([v, l]) => html`<option value="${v}" ${v === now ? raw('selected') : ''}>${l}</option>`)}</select></label>`;
const search = (now, placeholder) => html`<label class="field grow"><span class="field-label">검색어</span><span class="search">${icon('search')}<input class="input" name="q" value="${now}" placeholder="${placeholder}"></span></label>`;
const muted = (text) => html`<span class="muted">${text}</span>`;
/** 2026.12.01: a day of GA's, which is a Korean day wherever the browser is. */
const gaDay = (s) => (s ? `${s.slice(0, 4)}.${s.slice(4, 6)}.${s.slice(6, 8)}` : '—');
/** 2시간 전, and for something older than a week no more than its date. */
const since = (t) => { const s = ago(t); return s === date(t) ? '' : s; };
const logins = (list) => list.map((l) => html`${badge(LOGIN_LABEL[l] || l, 'gray')} `);

function sorted(rows, { key, dir }) {
  return rows.sort((a, b) => (typeof a[key] === 'string' ? a[key].localeCompare(b[key], 'ko') : a[key] - b[key]) * dir);
}

/** The filter form, the table with its pages, and where a click on a row leads. */
function table(el, f, { rows, cells, foot, href, headings, caption, unit, none, note }) {
  const form = $('#f', el);
  form.addEventListener('submit', (e) => { e.preventDefault(); f.q = form.q.value.trim(); f.page = 1; draw(); });
  form.addEventListener('change', (e) => { if (e.target.name in f && e.target.name !== 'q' && e.target.name !== 'range') { f[e.target.name] = e.target.value; f.page = 1; draw(); } });
  function draw() {
    const list = sorted(rows(), f.sort);
    f.page = Math.min(f.page, Math.max(1, Math.ceil(list.length / PAGE)));
    $('#top', el).innerHTML = html`<span>${unit(list)}</span><span class="muted small">제목 칸을 누르면 정렬돼요</span>`.s;
    $('#tw', el).innerHTML = html`<table class="tbl" style="min-width:980px"><caption class="sr-only">${caption}</caption>
      <thead><tr>${headings.map(([k, label], i) => html`<th scope="col" class="${i ? '' : 'l'}" ${i ? '' : raw('style="min-width:210px"')} ${k ? raw(`data-sort="${k}"`) : ''}>${label}</th>`)}</tr></thead>
      <tbody>${list.length ? list.slice((f.page - 1) * PAGE, f.page * PAGE).map((x) => html`<tr class="link" data-href="${href(x)}">${cells(x)}</tr>`)
      : html`<tr class="tbl-empty"><td colspan="${headings.length}">${none}</td></tr>`}</tbody>
      ${list.length ? html`<tfoot><tr>${foot(list)}</tr></tfoot>` : ''}</table>`.s;
    bindSort($('#tw table', el), f.sort, draw);
    $$('#tw tr.link', el).forEach((tr) => tr.addEventListener('click', (e) => { if (!e.target.closest('a')) location.hash = tr.dataset.href; }));
    $('#pg', el).replaceChildren(pager(list.length, f.page, PAGE, (p) => { f.page = p; draw(); }));
  }
  $('#note', el).innerHTML = note.s;
  draw();
}
const listing = html`<section><div class="tbl-top" id="top"></div><div class="tbl-wrap" id="tw"></div><div id="pg"></div></section><div class="notice notice-gray" id="note"></div>`;

// ---------- 로그인 사용자 ----------
async function accountList(page) {
  const { el, ctx, on, force } = page, f = filters.accounts;
  head(page);
  el.innerHTML = html`<div class="stack">${tabs('accounts')}${loading()}</div>`.s;
  let d;
  try { d = await getPeople(ctx.api, force); } catch (e) { if (on()) el.innerHTML = html`<div class="stack">${tabs('accounts')}${errorBox(e)}</div>`.s; return; }
  if (!on()) return;
  const own = (p) => p.admin || p.test, everyone = ctx.includeTest(), hidden = d.people.filter(own).length;
  const people = everyone ? d.people : d.people.filter((p) => !own(p));
  const now = Date.now(), within = (k, days) => people.filter((p) => p[k] && now - p[k] < days * DAY).length, sum = (list, k) => list.reduce((s, p) => s + p[k], 0);
  const known = d.accounts === 'ok';

  el.innerHTML = html`<div class="stack">${tabs('accounts')}
    ${known ? '' : html`<div class="notice notice-warn"><strong>${icon('info')} 가입일과 최근 로그인을 아직 읽을 수 없어요</strong>
      <p>서버 계정(coordi-billing)에 Firebase 계정 목록을 읽는 권한이 없어요. Google Cloud 콘솔 → IAM에서 이 계정에 <b>Firebase 인증 뷰어</b>(roles/firebaseauth.viewer) 역할을 더하면 채워져요. 그전까지는 도안이나 프로필을 서버에 둔 사용자만 나와요. 이름, 이메일, 로그인 방법은 대부분 비어 있고 최근 접속은 도안을 동기화한 시각이에요.</p></div>`}
    ${d.partial ? html`<div class="notice notice-warn"><strong>${icon('info')} 일부만 불러왔어요</strong><p>한 번에 읽을 수 있는 양을 넘어서 빠진 사용자나 도안이 있어요.</p></div>` : ''}
    <div class="kpis kpis-5">
      ${kpi('로그인 사용자', num(people.length), '명', known ? `최근 7일 가입 ${num(within('joined', 7))}명` : '서버에 기록이 있는 사용자')}
      ${kpi('최근 7일 접속', num(within('last', 7)), '명', `28일 안에는 ${num(within('last', 28))}명`)}
      ${kpi('도안을 넣은 사용자', num(people.filter((p) => p.patterns).length), '명', `서버에 동기화된 도안 ${num(sum(people, 'patterns'))}개`)}
      ${kpi('뜬 단', num(sum(people, 'done')), '단', `완성한 도안 ${num(sum(people, 'finished'))}개`)}
      ${kpi('PDF 백업', bytes(sum(people, 'bytes')), '', `파일 ${num(sum(people, 'files'))}개`)}
    </div>
    <form class="filters" id="f" role="search">
      ${search(f.q, '이름, 닉네임, UID 또는 이메일 앞 두 글자')}
      ${select('login', '로그인 방법', f.login, [['all', '전체'], ['google', 'Google'], ['apple', 'Apple'], ['kakao', '카카오']])}
      ${select('seen', '최근 접속', f.seen, [['all', '전체'], ['7', '7일 안'], ['28', '28일 안'], ['gone', '28일 넘게 없음']])}
      <button class="btn btn-primary" style="height:44px">검색</button>
    </form>${listing}</div>`.s;

  table(el, f, {
    rows: () => {
      const q = f.q.toLowerCase(), age = (p) => (now - p.last) / DAY;
      return people.filter((p) => (f.login === 'all' || p.logins.includes(f.login)) && (f.seen === 'all' || (f.seen === 'gone' ? p.last && age(p) >= 28 : age(p) < +f.seen))
        && (!q || `${p.nickname} ${p.name} ${p.uid}`.toLowerCase().includes(q) || p.email.toLowerCase().startsWith(q)));
    },
    headings: [['title', '이름'], ['', '로그인'], ['joined', '가입일'], ['last', '최근 접속'], ['patterns', '도안'], ['done', '뜬 단'], ['knitted', '마지막 뜨개'], ['bytes', 'PDF 백업'], ['tier', '이용권']],
    href: (p) => `#/people/a/${encodeURIComponent(p.uid)}`,
    cells: (p) => html`<td class="l"><a class="title-cell" href="#/people/a/${encodeURIComponent(p.uid)}">${p.title}</a>${marks(p)}<span class="sub">${[p.nickname && `닉네임 ${p.nickname}`, p.email, shortId(p.uid)].filter((s) => s && s !== p.title).join(' · ')}</span></td>
      <td class="nowrap">${p.logins.length ? logins(p.logins) : muted('—')}</td>
      <td class="num nowrap">${date(p.joined)}</td>
      <td class="num nowrap">${since(p.last) || date(p.last)}<span class="sub">${since(p.last) ? dateTime(p.last) : ''}</span></td>
      <td class="r nowrap">${num(p.patterns)}<span class="sub">완성 ${num(p.finished)}</span></td>
      <td class="r nowrap">${num(p.done)}<span class="sub">${num(p.rows)}단 중</span></td>
      <td class="num nowrap">${ago(p.knitted)}</td>
      <td class="r nowrap">${p.files ? bytes(p.bytes) : muted('—')}</td>
      <td class="nowrap">${p.tier === 'free' ? muted(TIER.free) : badge(TIER[p.tier] || p.tier, 'info')}</td>`,
    foot: (list) => html`<td class="l" colspan="4">합계 (${num(list.length)}명)</td><td class="r">${num(sum(list, 'patterns'))}</td><td class="r">${num(sum(list, 'done'))}</td><td></td><td class="r">${bytes(sum(list, 'bytes'))}</td><td></td>`,
    caption: '로그인한 사용자별 가입일, 최근 접속, 도안과 뜬 단',
    unit: (list) => html`로그인 사용자 <b>${num(list.length)}</b>명${!everyone && hidden ? html` <span class="muted small">· 관리자·테스트 계정 ${num(hidden)}개는 뺐어요 (맨 위 '테스트 계정 수치'를 켜면 보여요)</span>` : ''}`,
    none: people.length ? empty('조건에 맞는 사용자가 없어요', '', 'search') : empty('아직 로그인한 사용자가 없어요', '', 'users'),
    note: html`<p><b>최근 접속</b>은 앱이 로그인 정보를 새로 고친 시각과 도안을 동기화한 시각 가운데 늦은 쪽이에요. 앱을 켜 둔 채로는 한 시간쯤 늦게 잡힐 수 있고, 웹은 탭을 열어 두기만 해도 접속으로 잡힐 수 있어요.</p>
      <p><b>사용 시간</b>은 계정별로 기록하지 않아서 여기에는 없어요. <a href="#/people/devices">기기별</a>에서 볼 수 있어요.</p>
      <p><b>이름</b>은 로그인한 계정에 적힌 그대로예요. 카카오는 실명 대신 카카오 닉네임이 나와요. 이메일은 서버에서 가려서 보내요. 전체 주소가 필요하면 Firebase 콘솔의 Authentication에서 UID로 찾으세요.</p>`,
  });
}
const marks = (p) => html`${p.admin ? html` ${badge('관리자', 'info')}` : ''}${p.test ? html` ${badge('테스트', 'gray')}` : ''}${p.closed ? html` ${badge('정지', 'danger')}` : ''}`;

async function account({ el, ctx, on }, uid) {
  const crumbs = [['사용자별 현황', '#/people']];
  ctx.setHead({ title: '사용자 상세', crumbs: [...crumbs, ['사용자 상세']] });
  el.innerHTML = loading().s;
  let d, p, records = null, failed = null;
  try {
    d = await getPeople(ctx.api);
    p = d.people.find((x) => x.uid === uid);
    try { records = await ctx.api.recordsOf(uid); } catch (e) { failed = e; }
  } catch (e) { if (on()) el.innerHTML = errorBox(e).s; return; }
  if (!on()) return;
  const back = html`<a class="back-link" href="#/people">목록으로</a>`;
  if (!p) { el.innerHTML = html`${back}${empty('이 사용자를 찾지 못했어요', '탈퇴했거나, 서버에 남은 기록이 없는 계정이에요.', 'users')}`.s; return; }
  ctx.setHead({ title: p.title, desc: `UID ${uid}`, crumbs: [...crumbs, [p.title]],
    actions: html`${marks(p)}${p.nickname ? html`<a class="btn btn-tertiary" href="#/users/${encodeURIComponent(uid)}">마켓 활동 보기</a>` : ''}` });
  const time = (t) => (t ? html`<span class="num">${dateTime(t)}</span> <span class="muted small">${since(t)}</span>` : muted('—')), none = muted(d.accounts === 'ok' ? '없음' : '—');
  const list = p.list.slice().sort((a, b) => b.knitted - a.knitted || b.done - a.done);

  el.innerHTML = html`${back}<div class="stack">
    ${d.accounts === 'ok' ? '' : html`<div class="notice notice-warn"><p>서버에 Firebase 계정 목록을 읽는 권한이 없어서 가입일, 이메일, 이름, 마지막 로그인을 아직 알 수 없어요. 최근 접속은 도안을 동기화한 시각이에요.</p></div>`}
    <dl class="stats box" style="margin:0;border-radius:var(--radius);overflow:hidden">
      <div><dt>가입일</dt><dd>${date(p.joined)}</dd></div><div><dt>최근 접속</dt><dd>${ago(p.last)}</dd></div>
      <div><dt>도안</dt><dd>${num(p.patterns)}개</dd></div><div><dt>뜬 단</dt><dd>${num(p.done)}단</dd></div>
    </dl>
    <div class="cols">
      <section class="box"><div class="box-head"><h2>계정</h2><span class="desc">이메일은 가려서 보여요</span></div>
        <div class="box-body"><dl class="dl">
          <dt>로그인 방법</dt><dd>${p.logins.length ? logins(p.logins) : muted('—')}</dd>
          <dt>이메일</dt><dd>${p.email || none}</dd><dt>이름</dt><dd>${p.name || none}</dd>
          <dt>닉네임</dt><dd>${p.nickname || muted('프로필을 만들지 않았어요')}</dd>
          <dt>가입</dt><dd>${time(p.joined)}</dd><dt>마지막 로그인</dt><dd>${time(p.signedIn)}</dd><dt>최근 접속</dt><dd>${time(p.last)}</dd>
          <dt>사용 시간</dt><dd class="muted">계정별로는 아직 기록하지 않아요</dd>
          <dt>UID</dt><dd class="num small">${uid}</dd></dl></div></section>
      <section class="box"><div class="box-head"><h2>도안 보관함</h2><span class="desc">서버에 동기화된 기록</span></div>
        <div class="box-body"><dl class="dl">
          <dt>이용권</dt><dd>${p.tier === 'free' ? TIER.free : badge(TIER[p.tier] || p.tier, 'info')}${p.until ? html` <span class="muted small num">${date(p.until)}까지</span>` : ''}${p.term ? html` <span class="muted small">${{ monthly: '월간', yearly: '연간' }[p.term] || p.term} 구독</span>` : ''}</dd>
          <dt>도안</dt><dd>${num(p.patterns)}개 <span class="muted small">완성 ${num(p.finished)}개</span></dd>
          <dt>뜬 단</dt><dd>${num(p.done)}단 <span class="muted small">${num(p.rows)}단 중</span></dd>
          <dt>PDF 백업</dt><dd>${p.files ? html`${num(p.files)}개 <span class="muted small">${bytes(p.bytes)}</span>` : muted('없음')}</dd>
          <dt>마지막 뜨개</dt><dd>${time(p.knitted)}</dd><dt>마지막 동기화</dt><dd>${time(p.synced)}</dd></dl></div></section>
    </div>
    <section class="box"><div class="box-head"><h2>도안별 진행</h2><span class="desc">도안 이름은 사용자의 파일 이름이라 가져오지 않아요</span></div>
      <div class="box-body flush tbl-wrap">${list.length ? html`<table class="tbl"><caption class="sr-only">도안별 진행률과 마지막으로 뜬 시각</caption>
        <thead><tr><th scope="col" class="l">도안</th><th scope="col" class="l">진행</th><th scope="col">뜬 단</th><th scope="col">마지막 뜨개</th><th scope="col">상태</th></tr></thead>
        <tbody>${list.map((x, i) => html`<tr><td class="l">도안 ${i + 1}</td>
          <td class="l"><span class="rmini"><span style="width:${x.rows ? (x.done / x.rows) * 100 : 0}%"></span></span> <span class="num">${x.rows ? `${Math.round((x.done / x.rows) * 100)}%` : '—'}</span></td>
          <td class="r">${x.rows ? html`${num(x.done)}<span class="sub">${num(x.rows)}단 중</span>` : muted('—')}</td><td class="num nowrap">${ago(x.knitted)}</td>
          <td>${x.finished ? badge('완성', 'success') : x.done ? badge('뜨는 중', 'info') : badge(x.rows ? '시작 전' : '차트 없음', 'gray')}</td></tr>`)}</tbody></table>` : empty('서버에 동기화된 도안이 없어요', '도안이 기기에만 있거나 아직 넣지 않았어요.')}</div></section>
    <section class="box"><div class="box-head"><h2>구매 · 문의</h2></div><div class="box-body">${failed ? errorBox(failed) : recordsOf(records)}</div></section>
  </div>`.s;
}
function recordsOf({ purchases, inquiries }) {
  if (!purchases.length && !inquiries.length) return muted('구매와 문의 기록이 없어요');
  const kind = { pattern: '도안', subscription: '이용권', buttons: '버튼' };
  return html`<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">구매와 문의 기록</caption><thead><tr><th scope="col" class="l">내용</th><th scope="col">종류</th><th scope="col">금액 · 상태</th><th scope="col">시각</th></tr></thead><tbody>
    ${purchases.map((x) => html`<tr><td class="l">${x.title || kind[x.kind] || '구매'}</td><td>${kind[x.kind] || '구매'}</td><td>${won(x.price)}${x.method === 'test' ? html` ${badge('테스트', 'gray')}` : ''}${x.refunded ? html` ${badge('환불', 'gray')}` : ''}</td><td class="num nowrap">${dateTime(x.at)}</td></tr>`)}
    ${inquiries.map((x) => html`<tr><td class="l"><a href="#/inquiries/${encodeURIComponent(x.id)}">${x.subject || '(제목 없음)'}</a></td><td>문의</td><td>${statusBadge(x.status)}</td><td class="num nowrap">${dateTime(ms(x.updatedAt))}</td></tr>`)}</tbody></table></div>`;
}

// ---------- 기기별 ----------
const systemOf = (g) => (g.fam === 'web' || g.fam === 'local' ? PLATFORM_LABEL.web : `${g.platform}${g.version ? ` ${g.version}` : ''}${g.app ? ` · 앱 ${g.app}` : ''}`);
const many = (g) => (g.n > 1 ? html` ${badge(`${num(g.n)}대`, 'gray')}` : '');
const reinstalled = (g) => (g.again ? html` ${badge(g.n > 1 ? `재설치 ${num(g.again)}대` : '재설치', 'warn')}` : '');
const signedIn = (g) => (g.logins.length ? logins(g.logins) : g.signedIn ? badge('로그인', 'gray') : muted('기록 없음'));
/** 어제 21시대 · 12월 25일 17시대: GA's rows are asked for by the hour. Of a mere visit only the day is known. */
function hourAgo(hour, now = Date.now()) {
  if (!hour) return '—';
  const day = hour.slice(0, 8), when = day === kstDay(now) ? '오늘' : day === kstDay(now - DAY) ? '어제' : `${+hour.slice(4, 6)}월 ${+hour.slice(6, 8)}일`;
  return hour.length > 8 ? `${when} ${+hour.slice(8, 10)}시대` : when;
}

async function deviceList(page) {
  const { el, ctx, on, force } = page, f = filters.devices;
  head(page);
  el.innerHTML = html`<div class="stack">${tabs('devices')}${loading('GA에서 기기별 기록을 불러오는 중이에요')}</div>`.s;
  let ga;
  try { ga = await getDevices(ctx, force); } catch (e) { if (on()) el.innerHTML = html`<div class="stack">${tabs('devices')}${gaError(e)}</div>`.s; return; }
  if (!on()) return;
  const count = Object.fromEntries(byClass(ga.devices).map((c) => [c.cls, c.n])), sum = (list, k) => list.reduce((s, x) => s + x[k], 0);
  const all = ga.devices.filter((g) => g.n).map((g) => ({
    g, title: deviceName(g), first: g.born || g.firstDay, last: g.hour, n: g.n, seconds: g.seconds, sessions: g.sessions, days: Object.keys(g.days).length,
    added: g.events.pattern_add?.count || 0, rows: g.events.row_done?.count || 0, place: placeName(g.places[0]),
  }));

  el.innerHTML = html`<div class="stack">${tabs('devices')}
    <form class="filters" id="f" role="search">
      ${search(f.q, '기종 또는 지역')}
      ${select('cls', '분류', f.cls, [['all', `전체 (${num(ga.total)})`], ...Object.entries(CLASSES).map(([k, c]) => [k, `${c.label} (${num(count[k])})`])])}
      ${select('login', '로그인', f.login, [['all', '전체'], ['no', '로그인 기록 없음'], ['yes', '로그인한 기기']])}
      ${select('platform', '플랫폼', f.platform, [['all', '전체'], ...Object.entries(PLATFORM_LABEL)])}
      ${select('range', '기간', f.range, Object.entries(RANGES).map(([k, [label]]) => [k, label]))}
      <button class="btn btn-primary" style="height:44px">검색</button>
    </form>${listing}</div>`.s;
  $('#f', el).range.addEventListener('change', (e) => { f.range = e.target.value; f.page = 1; page.again(); });

  table(el, f, {
    rows: () => {
      const q = f.q.toLowerCase();
      return all.filter(({ g, title, place }) => (f.cls === 'all' || g.cls === f.cls) && (f.login === 'all' || g.signedIn === (f.login === 'yes')) && (f.platform === 'all' || g.platform === f.platform)
        && (!q || `${title} ${g.model} ${place}`.toLowerCase().includes(q)));
    },
    headings: [['title', '기기'], ['', '로그인'], ['first', '처음 접속'], ['last', '최근 접속'], ['seconds', '사용 시간'], ['sessions', '접속 횟수'], ['rows', '한 일'], ['place', '지역']],
    href: ({ g }) => `#/people/d/${encodeURIComponent(g.key)}`,
    cells: ({ g, title, days, added, rows, place }) => html`<td class="l"><a class="title-cell" href="#/people/d/${encodeURIComponent(g.key)}">${title}</a>${many(g)}${reinstalled(g)}${g.cls === 'real' ? '' : html` ${badge(CLASSES[g.cls].label, 'gray')}`}<span class="sub">${systemOf(g)}</span></td>
      <td class="nowrap">${signedIn(g)}</td>
      <td class="num nowrap">${gaDay(g.born || g.firstDay)}</td>
      <td class="num nowrap">${hourAgo(g.hour)}</td>
      <td class="r nowrap">${duration(g.seconds)}</td>
      <td class="r nowrap">${num(g.sessions)}회<span class="sub">${num(days)}일 동안</span></td>
      <td class="nowrap">${added || rows ? html`도안 ${num(added)} · 단 ${num(rows)}` : muted('—')}</td>
      <td class="nowrap">${place}</td>`,
    foot: (list) => html`<td class="l" colspan="4">합계 (${num(sum(list, 'n'))}대)</td><td class="r nowrap">${duration(sum(list, 'seconds'))}</td><td class="r">${num(sum(list, 'sessions'))}회</td>
      <td class="nowrap">도안 ${num(sum(list, 'added'))} · 단 ${num(sum(list, 'rows'))}</td><td></td>`,
    caption: '기기별 처음 접속, 최근 접속, 사용 시간과 접속 횟수',
    unit: (list) => html`기기 <b>${num(sum(list, 'n'))}</b>대 <span class="muted small">· ${RANGES[f.range][0]}${ga.until ? ` · ${hourText(ga.until)}대 기록까지` : ''}</span>${ga.sample ? html` ${badge('예시 데이터', 'sample')}` : ''}`,
    none: empty('조건에 맞는 기기가 없어요', '', 'search'),
    note: html`<p>로그인하지 않아도 같은 기기는 한 줄이에요. 앱을 지웠다 다시 깔면 새 기기로 잡히고, Android에서 그렇게 보이는 기기에는 <b>재설치</b> 표시가 붙어요. iPhone은 앱을 지운 것을 GA에 알려 주지 않아서 표시할 수 없어요. 웹은 방문 기록을 지우거나 Safari로 7일 넘게 안 열면 새 기기로 잡혀요.</p>
      <p><b>처음 접속</b>은 GA에 처음 잡힌 때예요. GA는 2026년 12월 5일에 켰어요. 그 전부터 앱을 쓰던 기기는 GA가 들어간 버전으로 업데이트한 날로 나오고, 그보다 먼저 한 로그인은 '기록 없음'이에요.</p>
      <p><b>로그인</b>은 그 기기에서 로그인한 기록이 있는지만 알려 줘요. GA에는 계정 번호를 보내지 않아서 어느 계정의 기기인지는 알 수 없고, 로그인한 사람은 로그인 사용자 목록에도 따로 나와요.</p>
      <p><b>사용 시간</b>은 앱이나 웹이 화면 맨 앞에 떠 있던 시간, <b>한 일</b>은 도안 추가와 단 완료 횟수예요. 밀어서 여러 단을 한꺼번에 완료하면 한 번으로 세요. 같은 날 처음 쓴 같은 기종은 GA가 나눠 주지 않아서 '2대'처럼 묶어 보여요.</p>
      ${ga.cut ? html`<p>GA가 기록 일부를 생략했어요. 숫자가 실제보다 조금 적을 수 있어요.</p>` : ''}`,
  });
}
function gaError(e) {
  const ex = explain(e);
  return html`<div class="notice notice-danger" role="alert"><strong>${icon('info')} ${ex.title}</strong><ol>${ex.steps.map((s) => html`<li>${s}</li>`)}</ol>
    <p class="small muted">오류 내용 (HTTP ${e.status || '—'}): ${e.message}</p></div>`;
}

async function device({ el, ctx, on, off }, key) {
  const crumbs = [['사용자별 현황', '#/people'], ['기기별', '#/people/devices']];
  ctx.setHead({ title: '기기 상세', crumbs: [...crumbs, ['기기 상세']] });
  el.innerHTML = loading('GA에서 기기별 기록을 불러오는 중이에요').s;
  let ga;
  try { ga = await getDevices(ctx); } catch (e) { if (on()) el.innerHTML = gaError(e).s; return; }
  if (!on()) return;
  const g = ga.devices.find((x) => x.key === key), period = RANGES[filters.devices.range][0];
  const back = html`<a class="back-link" href="#/people/devices">목록으로</a>`;
  if (!g) { el.innerHTML = html`${back}${empty('이 기기의 기록이 없어요', `${period} 안에 쓴 적이 없는 기기예요. 목록에서 기간을 바꿔 보세요.`, 'phone')}`.s; return; }
  const name = deviceName(g), used = Object.keys(g.days).sort();
  ctx.setHead({ title: name, desc: systemOf(g), crumbs: [...crumbs, [name]], actions: html`${many(g)}${reinstalled(g)} ${badge(CLASSES[g.cls].label, g.cls === 'real' ? 'success' : 'gray')}` });

  // every day from the first one shown to today
  const start = filters.devices.range === '28' ? fromKst(kstDay(Date.now() - 27 * DAY)) : fromKst(used[0]), days = [];
  for (let t = start; t && t <= Date.now(); t += DAY) {
    const s = kstDay(t);
    days.push({ label: `${+s.slice(4, 6)}.${+s.slice(6, 8)}`, full: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`, value: Math.round((g.days[s]?.seconds || 0) / 6) / 10 });
  }
  const rows = (o, k) => Object.entries(o).map(([n, v]) => ({ name: n, ...v })).sort((a, b) => b[k] - a[k]);
  const did = rows(g.events, 'count').filter((e) => e.count && !AUTOMATIC.has(e.name)), screens = rows(g.screens, 'views').filter((s) => s.views);
  const small = (heads, list, cells, none) => (list.length ? html`<table class="tbl"><thead><tr>${heads.map((h, i) => html`<th scope="col" class="${i ? '' : 'l'}">${h}</th>`)}</tr></thead><tbody>${list.map((x) => html`<tr>${cells(x)}</tr>`)}</tbody></table>` : empty(none));

  el.innerHTML = html`${back}<div class="stack">
    ${g.n > 1 ? html`<div class="notice notice-gray"><p>${g.fam === 'local' ? 'localhost를 연 브라우저' : '같은 날 처음 쓴 같은 기종'} <b>${num(g.n)}대</b>예요. GA가 한 대씩 나눠 주지 않아 함께 보여요. 아래 숫자는 ${num(g.n)}대를 더한 값이에요.</p></div>` : ''}
    <dl class="stats box" style="margin:0;border-radius:var(--radius);overflow:hidden">
      <div><dt>사용 시간</dt><dd>${duration(g.seconds)}</dd></div><div><dt>접속 횟수</dt><dd>${num(g.sessions)}회</dd></div>
      <div><dt>쓴 날</dt><dd>${num(used.length)}일</dd></div><div><dt>쓴 날 하루 평균</dt><dd>${duration(g.seconds / Math.max(1, used.length))}</dd></div>
    </dl>
    <section class="box"><div class="box-head"><h2>날짜별 사용 시간</h2><span class="desc">${period} · 분</span>${ga.sample ? html`<div class="right">${badge('예시 데이터', 'sample')}</div>` : ''}</div><div class="box-body"><div id="use"></div></div></section>
    <div class="cols">
      <section class="box"><div class="box-head"><h2>기기</h2></div><div class="box-body"><dl class="dl">
        <dt>기종</dt><dd>${name}${g.model && g.model !== name ? html` <span class="muted small">${g.model}</span>` : ''}</dd>
        <dt>운영체제</dt><dd>${g.fam === 'app' || g.fam === 'virtual' ? `${g.platform} ${g.version}` : g.os || muted('—')}</dd>
        <dt>${g.app ? '앱 버전' : '웹 주소'}</dt><dd>${g.app || g.host || muted('—')}</dd>
        <dt>언어</dt><dd>${languageNames(g).join(', ') || muted('—')}</dd>
        <dt>지역</dt><dd>${g.places.length ? g.places.slice(0, 5).map(placeName).join(', ') : muted('—')}</dd>
        <dt>로그인</dt><dd>${signedIn(g)}</dd>
        <dt>처음 접속</dt><dd class="num">${gaDay(g.born || g.firstDay)}${g.born && g.n === 1 && g.starts.length === 1 ? ` ${g.born.slice(8, 10)}:${g.born.slice(10)}` : ''}</dd>
        <dt>최근 접속</dt><dd class="num">${hourAgo(g.hour)}</dd>
        <dt>분류</dt><dd>${CLASSES[g.cls].label}${g.why ? html`<br><span class="muted small">${g.why}</span>` : ''}</dd>
        ${g.again ? html`<dt>재설치</dt><dd>${g.n > 1 ? `${num(g.n)}대 가운데 ${num(g.again)}대는 ` : ''}같은 기종이 앱을 지운 지 사흘 안에 같은 지역에서 새로 나타났어요. 같은 휴대폰으로 보여요.</dd>` : ''}</dl></div></section>
      <section class="box"><div class="box-head"><h2>한 일</h2><span class="desc">${period}</span></div><div class="box-body flush tbl-wrap">
        ${small(['이벤트', '횟수'], did, (e) => html`<td class="l">${EVENT_LABEL[e.name] || e.name}<span class="sub">${e.name}</span></td><td class="r">${num(e.count)}</td>`, '화면을 열어 본 것 말고는 한 일이 없어요')}</div></section>
    </div>
    <section class="box"><div class="box-head"><h2>본 화면</h2><span class="desc">${period}</span></div><div class="box-body flush tbl-wrap">
      ${small(['화면', '조회수', '머문 시간'], screens, (s) => html`<td class="l">${SCREEN_LABEL[s.name] || s.name}</td><td class="r">${num(s.views)}</td><td class="r nowrap">${duration(s.seconds)}</td>`, '화면 조회 기록이 없어요')}</div></section>
  </div>`.s;
  if (days.length) off(lineChart($('#use', el), days, { unit: '분', label: '날짜별 사용 시간' }));
}
