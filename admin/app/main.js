// Admin console shell: sign-in gate, header, left menu, breadcrumb and a hash router.
import { previewMode, GA_PROPERTY, FIREBASE_URL, GA_URL } from './config.js';
import { fb, checkAdmin, signInGoogle, clearGaToken, gaToken } from './fb.js';
import { firestoreApi, memoryApi, MEDIA_BASE } from './data.js';
import { setGaAuth } from './ga.js';
import { paymentText, watchPayments } from './payments.js';
import { html, raw, icon, num, toast, $, $$ } from './ui.js';
import * as dashboard from './views/dashboard.js';
import * as content from './views/content.js';
import * as users from './views/users.js';
import * as people from './views/people.js?v=20270103-inline-pattern-thumbnails';
import * as inquiries from './views/inquiries.js';
import * as designs from './views/designs.js';
import * as versions from './views/versions.js';
import * as promos from './views/promos.js';
import * as gifts from './views/gifts.js';
import * as notices from './views/notices.js';
import * as payments from './views/payments.js';
import * as settlements from './views/settlements.js';
import * as recognition from './views/recognition.js';
import * as resources from './views/resources.js';
import * as plans from './views/plans.js';

// Sidebar groups, each with an icon of its own that no entry has (each folds open/closed; the state is remembered per browser). count: the entry carries a number of what
// is new.
const MENU = [
  { group: '개요', id: 'overview', icon: 'home', items: [
    { key: 'dashboard', label: '대시보드 · GA 인사이트', icon: 'chart', view: dashboard, desc: 'Google 애널리틱스로 본 앱 사용 흐름과 인사이트예요.' },
    { key: 'people', label: '사용자별 현황', icon: 'users', view: people, desc: '앱을 쓰는 사람을 한 명씩 봐요. 로그인한 사람은 계정으로, 로그인하지 않은 사람은 쓰는 기기로 나와요.' },
  ] },
  { group: '마켓', id: 'market', icon: 'store', items: [
    { key: 'content', label: '마켓플레이스 콘텐츠', icon: 'grid', view: content, desc: '마켓에 올라온 게시물을 고치거나 숨겨요.' },
    { key: 'users', label: '사용자별 현황', icon: 'users', view: users, desc: '사용자마다 조회·좋아요·구매 현황을 봐요.' },
  ] },
  { group: '결제 · 정산', id: 'money', icon: 'wallet', items: [
    { key: 'payments', label: '결제 현황', icon: 'card', view: payments, count: true, desc: '누가 무엇을 얼마에 결제했고 지금 어떤 상태인지 봐요. 새 결제는 들어오는 대로 나와요.' },
    { key: 'promos', label: '프로모션 · 쿠폰', icon: 'tag', view: promos, desc: '도안 보관함의 이용권 쿠폰과 테스트 프로모션을 관리해요.' },
    { key: 'gifts', label: '이용권 지급', icon: 'gift', view: gifts, desc: '언제까지 가입한 사람 모두에게 이용권을 바로 넣어 줘요.' },
    { key: 'settlements', label: '정산', icon: 'won', view: settlements, desc: '판매자별 매출을 수수료·세금으로 나눠 월별로 정산하고, 지급 완료를 기록해요.' },
  ] },
  { group: '고객 지원', id: 'support', icon: 'headset', items: [
    { key: 'notices', label: '공지 · 이벤트', icon: 'info', view: notices, desc: '앱과 웹의 새 소식에 공지와 참여형 이벤트를 게시해요.' },
    { key: 'inquiries', label: '문의 관리', icon: 'chat', view: inquiries, count: true, desc: '앱의 문의하기로 들어온 메시지에 답해요. 답변은 앱에 바로 보여요.' },
  ] },
  { group: '개발 · 기록', id: 'records', icon: 'code', items: [
    { key: 'recognition', label: '도안 인식', icon: 'scan', view: recognition, desc: '도안에서 차트를 찾는 방법을 앱 업데이트 없이 바꿔요. 올리기 전에 PDF로 시험해 볼 수 있어요.' },
    { key: 'resources', label: '리소스 사용량', icon: 'gauge', view: resources, desc: 'Firebase·Cloudflare·GA 무료 한도를 오늘 얼마나 썼는지 개발자용으로 모아 봐요.' },
    { key: 'designs', label: '디자인 시안', icon: 'phone', view: designs, desc: '앱 화면 디자인 시안을 비교해요.' },
    { key: 'versions', label: '버전 기록', icon: 'clock', view: versions, desc: '앱과 웹이 언제, 무엇이, 누구에 의해 바뀌었는지 모아 봐요.' },
  ] },
  { group: '기획', id: 'planning', icon: 'bulb', items: [
    { key: 'plans', label: '기획 문서', icon: 'slides', view: plans, desc: '날짜별로 쌓인 기획 슬라이드를 웹에서 바로 봐요.' },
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
// up to when this browser has shown the payments; null: it never has
const SEEN_KEY = 'coordi-admin-payments-seen';
const paymentsSeen = {
  get: () => { try { const t = localStorage.getItem(SEEN_KEY); return t === null ? null : Number(t); } catch (e) { return null; } },
  set: (t) => { try { localStorage.setItem(SEEN_KEY, String(t)); } catch (e) { /* storage blocked */ } },
};
let teardown = [];
const cleanupAll = () => { teardown.forEach((f) => { try { f(); } catch (e) { /* already gone */ } }); teardown = []; };

const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.1 5.3-4.6 7l7.1 5.5c4.2-3.9 7.2-9.6 7.2-17z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.4-4.6 2.2-8.8 2.2-6.3 0-11.6-4.1-13.5-9.7l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';

// ---------- standalone screens (signed out / denied / errors) ----------
function authFrame(inner) {
  root.innerHTML = html`<div class="auth">
    <header class="header"><a class="brand" href="./"><img src="shared/logo.png" alt=""><b>관리자</b><span>앱 운영</span></a></header>
    <main class="auth-main">${inner}</main>
    <footer class="footer">앱 운영자 전용 화면이에요. 관리자 권한은 Firestore 보안 규칙에서 확인해요.</footer></div>`.s;
}
function renderLoading(text) {
  authFrame(html`<div class="loading"><span class="spinner"></span>${text}</div>`);
}
// A password box with an eye button that shows / hides what was typed.
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const pwBox = (name, label, auto, extra = '') => html`<label class="field"><span class="field-label">${label}</span>
  <span class="pw"><input class="input" type="password" name="${name}" autocomplete="${auto}" required ${raw(extra)}>
  <button class="pw-eye" type="button" aria-label="비밀번호 보기" aria-pressed="false">${raw(EYE)}</button></span></label>`;
function bindEyes(scope) {
  scope.querySelectorAll('.pw-eye').forEach((b) => b.addEventListener('click', () => {
    const input = b.previousElementSibling, show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    b.innerHTML = show ? EYE_OFF : EYE;
    b.setAttribute('aria-pressed', String(show));
    b.setAttribute('aria-label', show ? '비밀번호 숨기기' : '비밀번호 보기');
    input.focus();
  }));
}

function renderSignIn(onSignIn, err = '', onPassword = null) {
  authFrame(html`<section class="auth-card" aria-labelledby="t">
    <div class="auth-icon">${icon('lock')}</div>
    <div><h1 id="t">관리자 로그인</h1><p style="margin-top:6px">관리자 비밀번호를 입력하거나, 관리자로 등록된 Google 계정으로 로그인하세요.</p></div>
    ${err ? html`<div class="notice notice-danger" role="alert"><strong>로그인하지 못했어요</strong><p>${err}</p></div>` : ''}
    <form class="pw-form" id="pwForm" novalidate>
      ${pwBox('password', '비밀번호', 'current-password', 'autofocus')}
      <p class="pw-msg" id="pwMsg" role="alert" hidden></p>
      <button class="btn btn-primary btn-lg" type="submit" id="pwGo">비밀번호로 로그인</button>
    </form>
    <div class="auth-or"><span>또는</span></div>
    <button class="btn btn-google" id="signin" type="button">${raw(GOOGLE_G)} Google 계정으로 로그인</button>
    <ul class="auth-list">
      <li>비밀번호를 5번 틀리면 15분 동안 비밀번호 로그인이 잠겨요(다시 잠길 때마다 2배). Google 로그인은 그대로 돼요.</li>
      <li>관리자가 아닌 계정은 로그인해도 데이터를 볼 수 없어요.</li>
    </ul></section>`);
  $('#signin').addEventListener('click', onSignIn);
  const form = $('#pwForm');
  bindEyes(form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = form.password.value, msg = $('#pwMsg'), go = $('#pwGo');
    if (!pw) { form.password.focus(); return; }
    if (!onPassword) { toast('미리보기에서는 로그인하지 않아요'); return; }
    msg.hidden = true; go.disabled = true; go.textContent = '확인하고 있어요…';
    const text = await onPassword(pw);
    if (text) {
      msg.textContent = text; msg.hidden = false;
      go.disabled = false; go.textContent = '비밀번호로 로그인';
      form.password.select();
    }
  });
}

// Worker errors of the password endpoints → what to tell the admin.
function passwordMessage(status, error) {
  const n = Number(String(error || '').split(':')[1]) || 0;
  if (status === 429) return `비밀번호를 여러 번 틀려서 잠겼어요. 약 ${n >= 60 ? `${Math.round(n / 60)}시간` : `${n}분`} 뒤에 다시 시도하거나 Google로 로그인하세요.`;
  if (status === 401 && error === 'wrong current') return '현재 비밀번호가 맞지 않아요.';
  if (status === 401) return `비밀번호가 맞지 않아요. ${n}번 더 틀리면 잠시 잠겨요.`;
  if (status === 400 && error === 'too short') return '새 비밀번호는 4자 이상이어야 해요.';
  if (status === 501) return '비밀번호 로그인이 아직 설정되지 않았어요.';
  return `잠시 뒤 다시 시도해 주세요. (${status} ${error || ''})`;
}
async function postWorker(path, body, token) {
  const r = await fetch(`${MEDIA_BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, ...j };
}

// 비밀번호 변경 (header button)
function changePasswordDialog(getToken) {
  const d = document.createElement('dialog');
  d.className = 'modal';
  d.innerHTML = html`<form novalidate>
    <h2 class="modal-title">비밀번호 변경</h2>
    <div class="modal-body">비밀번호 로그인에 쓰는 관리자 비밀번호를 바꿔요. 짐작하기 어렵게 길게 정하는 걸 권해요.</div>
    ${pwBox('current', '현재 비밀번호', 'current-password')}
    ${pwBox('next', '새 비밀번호 (4자 이상)', 'new-password')}
    ${pwBox('again', '새 비밀번호 확인', 'new-password')}
    <p class="pw-msg" role="alert" hidden></p>
    <div class="modal-actions">
      <button class="btn btn-secondary" type="button" data-close>취소</button>
      <button class="btn btn-primary" type="submit">변경</button>
    </div></form>`.s;
  document.body.appendChild(d);
  const f = d.querySelector('form'), msg = d.querySelector('.pw-msg');
  bindEyes(f);
  const say = (t) => { msg.textContent = t; msg.hidden = false; };
  d.querySelector('[data-close]').addEventListener('click', () => d.close());
  d.addEventListener('close', () => d.remove());
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const current = f.current.value, next = f.next.value;
    if (!current) return say('현재 비밀번호를 입력하세요.');
    if (next.length < 4) return say('새 비밀번호는 4자 이상이어야 해요.');
    if (next !== f.again.value) return say('새 비밀번호 두 칸이 서로 달라요.');
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      const r = await postWorker('/admin/password', { current, next }, await getToken());
      if (!r.ok) { say(passwordMessage(r.status, r.error)); return; }
      d.close();
      toast('비밀번호를 바꿨어요');
    } catch (err) {
      say('서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    } finally { btn.disabled = false; }
  });
  d.showModal();
  f.current.focus();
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
      <a class="brand" href="#/dashboard"><img src="shared/logo.png" alt=""><b>관리자</b><span>앱 운영</span></a>
      <div class="spacer"></div>
      <div class="account">
        <label class="check" title="테스트 계정(관리자가 표시한 계정·샘플 공방)의 수치를 목록과 합계에 넣을지 정해요. 대시보드에는 개발·심사 기기와 로봇 방문까지 넣고, 개요의 사용자별 현황에는 관리자 계정까지, 결제 현황에는 관리자의 결제와 스토어의 테스트 결제까지 넣어요"><input type="checkbox" id="incTest" ${ctx.includeTest() ? raw('checked') : ''}> 테스트 계정 수치</label>
        <span class="who">${u.photo ? html`<span class="avatar"><img src="${u.photo}" alt="" referrerpolicy="no-referrer"></span>` : html`<span class="avatar">${(u.name || '관')[0]}</span>`}
          <span class="name">${u.name || '관리자'} 님</span></span>
        <button class="btn btn-tertiary btn-sm" type="button" id="pwChange">비밀번호 변경</button>
        <button class="btn btn-tertiary btn-sm" type="button" id="logout">로그아웃</button>
      </div>
    </header>
    <div class="layout">
      <nav class="side" id="side" aria-label="관리 메뉴">
        ${MENU.map((g) => html`<details class="side-group" data-group="${g.id}" ${foldClosed.has(g.id) ? '' : raw('open')}>
          <summary class="side-title">${icon(g.icon)}<span>${g.group}</span></summary><ul>${g.items.map((r) => html`
          <li><a href="#/${r.key}" data-key="${r.key}">${icon(r.icon)}<span>${r.label}</span>${r.count ? raw('<span class="count" hidden></span>') : ''}</a></li>`)}</ul></details>`)}
        <div class="side-foot"><a href="${FIREBASE_URL}" target="_blank" rel="noopener">Firebase 콘솔 ↗</a><br><a href="${GA_URL}" target="_blank" rel="noopener">Google 애널리틱스 ↗</a><br>Firebase 프로젝트 <b>core-d-7ef1e</b><br>GA4 속성 <b>${GA_PROPERTY}</b>${ctx.preview ? html`<br><b style="color:var(--warn)">미리보기 · 예시 데이터</b>` : ''}</div>
      </nav>
      <div class="scrim" id="scrim"></div>
      <div class="content-wrap">
        <main class="content" id="main">
          <ol class="crumb" id="crumb"></ol>
          <div class="page-head"><div><h1 id="title"></h1><p id="desc"></p></div><div class="actions" id="actions"></div></div>
          <div id="view"></div>
        </main>
        <footer class="footer">관리자 · 사용자 정보는 운영 목적으로만 열람하세요.</footer>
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
  $('#pwChange').addEventListener('click', () => (ctx.preview ? toast('미리보기에서는 바꾸지 않아요') : changePasswordDialog(ctx.idToken)));
  $('#incTest').addEventListener('change', (e) => {
    setIncludeTest(e.target.checked);
    ctx.payments.recount();
    if (current && current.handle && current.handle.cleanup) current.handle.cleanup();
    current = null; route();
  });

  // what is new, in the menu
  const setCount = (key, n, what) => {
    const el = $(`#side a[data-key="${key}"] .count`);
    if (!el) return;
    el.hidden = !n; el.textContent = n > 99 ? '99+' : String(n);
    el.setAttribute('aria-label', `${what} ${n}건`);
  };
  const offCount = ctx.api.watchInquiries((list) => setCount('inquiries', list.filter((q) => q.adminUnread).length, '읽지 않은 문의'), () => {});
  teardown.push(offCount);

  // Every page tells of a payment. Who is on another tab hears of it on coming back.
  let news = [];
  const say = () => {
    if (document.hidden || !news.length) return;
    (news.length > 3 ? [`결제가 ${num(news.length)}건 들어왔어요`] : news).forEach((text) => toast(text, 'ok', 6000));
    news = [];
  };
  document.addEventListener('visibilitychange', say);
  teardown.push(() => document.removeEventListener('visibilitychange', say));
  ctx.payments = watchPayments(ctx.api, { seen: paymentsSeen, includeTest: ctx.includeTest,
    onPaid: (list, people) => { news.push(...list.map((x) => paymentText(x, people))); say(); } });
  ctx.payments.on(() => setCount('payments', ctx.payments.count(), '보지 않은 결제'));
  const elsewhere = (e) => { if (e.key === SEEN_KEY) ctx.payments.sync(); };
  window.addEventListener('storage', elsewhere);
  teardown.push(ctx.payments.stop, () => window.removeEventListener('storage', elsewhere));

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
    try { await signInGoogle(m); } catch (e) { const msg = signInMessage(e); if (msg) renderSignIn(doSignIn, msg, doPassword); }
  };
  // 비밀번호 로그인: the Worker checks the password and hands back a custom token for the admin account
  const doPassword = async (password) => {
    try {
      const r = await postWorker('/admin/password-login', { password });
      if (!r.ok || !r.token) return passwordMessage(r.status, r.error);
      await A.signInWithCustomToken(auth, r.token);
      return '';
    } catch (e) { return '로그인 서버에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.'; }
  };
  const logout = async () => { clearGaToken(); cleanupAll(); runningUid = null; await A.signOut(auth); };
  A.onAuthStateChanged(auth, async (user) => {
    if (!user) { cleanupAll(); runningUid = null; window.__coordiAdminOK = false; renderSignIn(doSignIn, '', doPassword); return; }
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
      idToken: () => auth.currentUser.getIdToken(),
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
  const { PREVIEW_SEED, PREVIEW_SEEN, PREVIEW_PLAY } = await import('./preview-data.js');
  startApp({
    includeTest,
    preview: true,
    api: memoryApi(p === 'seen' ? PREVIEW_SEEN : PREVIEW_SEED, PREVIEW_PLAY),
    user: { uid: 'preview', name: '미리보기 관리자', photo: null, email: '' },
    logout: () => toast('미리보기에서는 로그아웃하지 않아요'),
    gaToken: () => null,
    connectGa: async () => { toast('미리보기에서는 GA에 연결하지 않아요'); return false; },
  });
}

boot();
