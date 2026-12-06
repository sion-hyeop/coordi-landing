// Admin console shell: sign-in gate, header, left menu, breadcrumb and a hash router.
import { previewMode, GA_PROPERTY, FIREBASE_URL, GA_URL } from './config.js';
import { fb, checkAdmin, signInGoogle, clearGaToken, gaToken } from './fb.js';
import { firestoreApi, memoryApi } from './data.js';
import { setGaAuth } from './ga.js';
import { html, raw, icon, toast, $, $$ } from './ui.js';
import * as dashboard from './views/dashboard.js';
import * as content from './views/content.js';
import * as users from './views/users.js';
import * as inquiries from './views/inquiries.js';
import * as designs from './views/designs.js';
import * as versions from './views/versions.js';
import * as promos from './views/promos.js';
import * as settlements from './views/settlements.js';
import * as resources from './views/resources.js';

// Sidebar groups (each folds open/closed; the state is remembered per browser).
const MENU = [
  { group: '개요', id: 'overview', items: [
    { key: 'dashboard', label: '대시보드 · GA 인사이트', icon: 'chart', view: dashboard, desc: 'Google 애널리틱스로 본 앱 사용 흐름과 인사이트예요.' },
  ] },
  { group: '마켓', id: 'market', items: [
    { key: 'content', label: '마켓플레이스 콘텐츠', icon: 'grid', view: content, desc: '마켓에 올라온 게시물을 고치거나 숨겨요.' },
    { key: 'users', label: '사용자별 현황', icon: 'users', view: users, desc: '사용자마다 조회·좋아요·구매 현황을 봐요.' },
  ] },
  { group: '결제 · 정산', id: 'money', items: [
    { key: 'promos', label: '프로모션 · 쿠폰', icon: 'tag', view: promos, desc: 'Pro 요금제의 무료 체험·할인 이벤트와 쿠폰 코드를 만들고 관리해요.' },
    { key: 'settlements', label: '정산', icon: 'won', view: settlements, desc: '판매자별 매출을 수수료·세금으로 나눠 월별로 정산하고, 지급 완료를 기록해요.' },
  ] },
  { group: '고객 지원', id: 'support', items: [
    { key: 'inquiries', label: '문의 관리', icon: 'chat', view: inquiries, desc: '앱의 문의하기로 들어온 메시지에 답해요. 답변은 앱에 바로 보여요.' },
  ] },
  { group: '개발 · 기록', id: 'records', items: [
    { key: 'resources', label: '리소스 사용량', icon: 'gauge', view: resources, desc: 'Firebase·Cloudflare·GA 무료 한도를 오늘 얼마나 썼는지 개발자용으로 모아 봐요.' },
    { key: 'designs', label: '디자인 시안', icon: 'phone', view: designs, desc: '앱 화면 디자인 시안을 비교해요.' },
    { key: 'versions', label: '버전 기록', icon: 'clock', view: versions, desc: '앱과 웹이 언제, 무엇이, 누구에 의해 바뀌었는지 모아 봐요.' },
  ] },
];
const FOLD_KEY = 'coordi-admin-side-closed';
let foldClosed = new Set();
try { foldClosed = new Set(JSON.parse(localStorage.getItem(FOLD_KEY) || '[]')); } catch (e) { /* storage blocked */ }
const saveFold = () => { try { localStorage.setItem(FOLD_KEY, JSON.stringify([...foldClosed])); } catch (e) { /* storage blocked */ } };
const ROUTES = Object.fromEntries(MENU.flatMap((g) => g.items).map((r) => [r.key, r]));
const root = $('#app');
// header checkbox: numbers of test accounts are left out until it is on (off at first)
const TEST_KEY = 'coordi-admin-include-test';
let includeTestOn = false;
try { includeTestOn = localStorage.getItem(TEST_KEY) === '1'; } catch (e) { /* storage blocked */ }
const setIncludeTest = (v) => { includeTestOn = v; try { localStorage.setItem(TEST_KEY, v ? '1' : '0'); } catch (e) { /* storage blocked */ } };
const includeTest = () => includeTestOn;
let teardown = [];
const cleanupAll = () => { teardown.forEach((f) => { try { f(); } catch (e) { /* already gone */ } }); teardown = []; };

const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.6 7l7.1 5.5c4.2-3.9 7.2-9.6 7.2-17z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.6 2.2-8.8 2.2-6.3 0-11.6-4.1-13.5-9.7l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

// ---------- standalone screens (signed out / denied / errors) ----------
function authFrame(inner) {
  root.innerHTML = html`<div class="auth">
    <header class="header"><a class="brand" href="./"><img src="shared/logo.png" alt=""><b>Coordi 관리자</b><span>코어디 앱 운영</span></a></header>
    <main class="auth-main">${inner}</main>
    <footer class="footer">Coordi(코어디) 앱 운영자 전용 화면이에요. 관리자 권한은 Firestore 보안 규칙에서 확인해요.</footer></div>`.s;
}
function renderLoading(text) {
  authFrame(html`<div class="loading"><span class="spinner"></span>${text}</div>`);
}
function renderSignIn(onSignIn, err = '') {
  authFrame(html`<section class="auth-card" aria-labelledby="t">
    <div class="auth-icon">${icon('lock')}</div>
    <div><h1 id="t">관리자 로그인</h1><p style="margin-top:6px">관리자로 등록된 Google 계정으로 로그인하세요.</p></div>
    <button class="btn btn-google" id="signin" type="button">${raw(GOOGLE_G)} Google 계정으로 로그인</button>
    ${err ? html`<div class="notice notice-danger" role="alert"><strong>로그인하지 못했어요</strong><p>${err}</p></div>` : ''}
    <ul class="auth-list">
      <li>로그인 창에서 "Google 애널리틱스 데이터 보기"도 허용하면 대시보드에 GA 통계가 나와요.</li>
      <li>"확인되지 않은 앱" 경고가 보이면 고급 → 이동을 눌러 계속할 수 있어요.</li>
      <li>관리자가 아닌 계정은 로그인해도 데이터를 볼 수 없어요.</li>
    </ul></section>`);
  $('#signin').addEventListener('click', onSignIn);
}
function renderDenied(user, onSwitch, onLogout) {
  authFrame(html`<section class="auth-card" aria-labelledby="t">
    <div class="auth-icon danger">${icon('lock')}</div>
    <div><h1 id="t">관리자 권한이 없는 계정이에요</h1>
      <p style="margin-top:6px">${user.email || user.displayName || '이 계정'}(으)로 로그인했지만 관리자 목록에 없어요.
      관리자 계정으로 다시 로그인하거나, 운영자에게 Firestore 규칙의 관리자 목록에 추가해 달라고 요청하세요.</p></div>
    <div class="btn-row"><button class="btn btn-primary" id="switch" type="button">다른 계정으로 로그인</button>
      <button class="btn btn-tertiary" id="logout" type="button">로그아웃</button></div></section>`);
  $('#switch').addEventListener('click', onSwitch);
  $('#logout').addEventListener('click', onLogout);
}
function renderFatal(title, e) {
  authFrame(html`<section class="auth-card"><div class="auth-icon danger">${icon('info')}</div>
    <div><h1>${title}</h1><p style="margin-top:6px">${(e && (e.message || e.code)) || String(e)}</p></div>
    <button class="btn btn-primary" type="button" onclick="location.reload()">다시 시도</button></section>`);
}

function signInMessage(e) {
  const code = (e && e.code) || '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
  if (code === 'auth/popup-blocked') return '브라우저가 로그인 창(팝업)을 막았어요. 주소창의 팝업 차단을 풀고 다시 누르세요.';
  if (code === 'auth/unauthorized-domain') return `이 주소(${location.hostname})는 Firebase 승인 도메인이 아니에요.`;
  return (e && (e.message || code)) || String(e);
}

// ---------- the app ----------
function startApp(ctx) {
  cleanupAll();
  window.__coordiAdminOK = true; // lets the design-mockup iframes skip their own sign-in check
  const u = ctx.user;
  root.innerHTML = html`
    <header class="header">
      <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" id="menuBtn">${icon('menu')}</button>
      <a class="brand" href="#/dashboard"><img src="shared/logo.png" alt=""><b>Coordi 관리자</b><span>코어디 앱 운영</span></a>
      <div class="spacer"></div>
      <div class="account">
        <label class="check" title="테스트 계정(관리자가 표시한 계정·샘플 공방)의 수치를 목록과 합계에 넣을지 정해요"><input type="checkbox" id="incTest" ${ctx.includeTest() ? raw('checked') : ''}> 테스트 계정 수치</label>
        <span class="who">${u.photo ? html`<span class="avatar"><img src="${u.photo}" alt="" referrerpolicy="no-referrer"></span>` : html`<span class="avatar">${(u.name || '관')[0]}</span>`}
          <span class="name">${u.name || '관리자'} 님</span></span>
        <button class="btn btn-tertiary btn-sm" type="button" id="logout">로그아웃</button>
      </div>
    </header>
    <div class="layout">
      <nav class="side" id="side" aria-label="관리 메뉴">
        ${MENU.map((g) => html`<details class="side-group" data-group="${g.id}" ${foldClosed.has(g.id) ? '' : raw('open')}>
          <summary class="side-title">${g.group}</summary><ul>${g.items.map((r) => html`
          <li><a href="#/${r.key}" data-key="${r.key}">${icon(r.icon)}<span>${r.label}</span>${r.key === 'inquiries' ? raw('<span class="count" id="inqCount" hidden></span>') : ''}</a></li>`)}</ul></details>`)}
        <div class="side-foot"><a href="${FIREBASE_URL}" target="_blank" rel="noopener">Firebase 콘솔 ↗</a><br><a href="${GA_URL}" target="_blank" rel="noopener">Google 애널리틱스 ↗</a><br>Firebase 프로젝트 <b>core-d-7ef1e</b><br>GA4 속성 <b>${GA_PROPERTY}</b>${ctx.preview ? html`<br><b style="color:var(--warn)">미리보기 · 예시 데이터</b>` : ''}</div>
      </nav>
      <div class="scrim" id="scrim"></div>
      <div class="content-wrap">
        <main class="content" id="main">
          <ol class="crumb" id="crumb"></ol>
          <div class="page-head"><div><h1 id="title"></h1><p id="desc"></p></div><div class="actions" id="actions"></div></div>
          <div id="view"></div>
        </main>
        <footer class="footer">Coordi(코어디) 관리자 · 사용자 정보는 운영 목적으로만 열람하세요.</footer>
      </div>
    </div>
    ${ctx.preview ? raw('<div class="preview-flag">미리보기 (localhost)</div>') : ''}`.s;

  const setNav = (open) => { document.body.classList.toggle('nav-open', open); $('#menuBtn').setAttribute('aria-expanded', String(open)); };
  $('#menuBtn').addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  $('#scrim').addEventListener('click', () => setNav(false));
  $$('#side details.side-group').forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) foldClosed.delete(d.dataset.group); else foldClosed.add(d.dataset.group);
    saveFold();
  }));
  $('#logout').addEventListener('click', ctx.logout);
  $('#incTest').addEventListener('change', (e) => {
    setIncludeTest(e.target.checked);
    if (current && current.handle && current.handle.cleanup) current.handle.cleanup();
    current = null; route();
  });

  // unread inquiries in the menu
  const offCount = ctx.api.watchInquiries((list) => {
    const n = list.filter((q) => q.adminUnread).length, el = $('#inqCount');
    if (!el) return;
    el.hidden = !n; el.textContent = n > 99 ? '99+' : String(n);
    el.setAttribute('aria-label', `읽지 않은 문의 ${n}건`);
  }, () => {});
  teardown.push(offCount);

  let current = null; // {key, handle}
  ctx.setHead = ({ title, desc, crumbs = [], actions = '' }) => {
    $('#title').textContent = title;
    $('#desc').textContent = desc || '';
    $('#desc').hidden = !desc;
    $('#crumb').innerHTML = html`<li><a href="#/dashboard">홈</a></li>${crumbs.map(([label, href]) => html`<li>${href ? html`<a href="${href}">${label}</a>` : label}</li>`)}`.s;
    $('#actions').innerHTML = String(actions);
    document.title = `${title} · Coordi 관리자`;
  };
  ctx.navigate = (hash) => { location.hash = hash; };

  const route = () => {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    const key = ROUTES[parts[0]] ? parts[0] : 'dashboard';
    const params = parts.slice(1);
    const r = ROUTES[key];
    $$('#side a').forEach((a) => (a.dataset.key === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    // the open page's group is never folded away
    const cur = $(`#side a[data-key="${key}"]`)?.closest('details');
    if (cur && !cur.open) cur.open = true;
    setNav(false);
    if (current && current.key === key && current.handle && current.handle.update) { current.handle.update(params); return; }
    if (current && current.handle && current.handle.cleanup) current.handle.cleanup();
    ctx.setHead({ title: r.label, desc: r.desc, crumbs: [[r.label]] });
    const view = $('#view');
    view.innerHTML = '';
    current = { key, handle: r.view.render(view, params, { ...ctx, route: r }) || null };
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', route);
  teardown.push(() => window.removeEventListener('hashchange', route));
  teardown.push(() => { if (current && current.handle && current.handle.cleanup) current.handle.cleanup(); current = null; });
  route();
}

async function boot() {
  const p = previewMode();
  if (p) return bootPreview(p);
  renderLoading('로그인 상태를 확인하고 있어요');
  let m;
  try { m = await fb(); } catch (e) { renderFatal('Firebase를 불러오지 못했어요', e); return; }
  const { A, auth } = m;
  setGaAuth(() => auth.currentUser.getIdToken());
  let runningUid = null;
  const doSignIn = async () => {
    try { await signInGoogle(m); } catch (e) { const msg = signInMessage(e); if (msg) renderSignIn(doSignIn, msg); }
  };
  const logout = async () => { clearGaToken(); cleanupAll(); runningUid = null; await A.signOut(auth); };
  A.onAuthStateChanged(auth, async (user) => {
    if (!user) { cleanupAll(); runningUid = null; window.__coordiAdminOK = false; renderSignIn(doSignIn); return; }
    if (user.uid === runningUid) return; // e.g. "GA 다시 연결" with the same account
    renderLoading('관리자 권한을 확인하고 있어요');
    let ok;
    try { ok = await checkAdmin(m); } catch (e) { renderFatal('관리자 권한을 확인하지 못했어요', e); return; }
    if (!ok) {
      renderDenied(user, async () => { clearGaToken(); await A.signOut(auth); doSignIn(); }, logout);
      return;
    }
    runningUid = user.uid;
    startApp({
      includeTest,
      preview: false,
      api: firestoreApi(m), // m carries auth too: R2 calls send the admin's ID token
      user: { uid: user.uid, name: user.displayName, photo: user.photoURL, email: user.email },
      logout,
      gaToken: () => 'worker',
      connectGa: async () => {
        try { await signInGoogle(m); return true; } catch (e) { const msg = signInMessage(e); if (msg) toast(msg, 'err'); return false; }
      },
    });
  });
}

async function bootPreview(p) {
  if (p === 'signin') return renderSignIn(() => toast('미리보기에서는 로그인하지 않아요'));
  if (p === 'denied') return renderDenied({ displayName: '미리보기 계정' }, () => {}, () => {});
  const { PREVIEW_SEED } = await import('./preview-data.js');
  startApp({
    includeTest,
    preview: true,
    api: memoryApi(PREVIEW_SEED),
    user: { uid: 'preview', name: '미리보기 관리자', photo: null, email: '' },
    logout: () => toast('미리보기에서는 로그아웃하지 않아요'),
    gaToken: () => null,
    connectGa: async () => { toast('미리보기에서는 GA에 연결하지 않아요'); return false; },
  });
}

boot();
