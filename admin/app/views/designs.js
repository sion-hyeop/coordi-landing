// 디자인 시안: interactive prototypes of the app (c/ is the current app, a/ and b/ start as copies),
// each in an iframe with ?embed=1 (no page header). Everything inside is clickable like the app.
import { html, icon, dateTime, ago } from '../ui.js';
import { ms } from '../data.js';

const VARIANTS = [
  ['c', '시안 C · 지금 앱', '지금 앱으로 고정'],
  ['a', '시안 A · 새 디자인', '2026-12-07 새 디자인 (참고 시안 적용)'],
  ['b', '시안 B', 'C에서 복사한 시작점'],
];
const H = 520;

// Last change of each prototype: the newest web commit touching admin/<k>/ (from 버전 기록, which
// lists each commit's files). admin/shared/ (proto.js, proto.css) is used by all three.
let lastByKey = null;
async function loadLast(ctx) {
  if (lastByKey) return lastByKey;
  const items = await ctx.api.listChangelog();
  const out = {};
  for (const x of items) { // newest first
    if (x.repo !== 'web' || !Array.isArray(x.files)) continue;
    for (const k of ['a', 'b', 'c', 'shared']) {
      if (!out[k] && x.files.some((f) => f.path.startsWith(`admin/${k}/`))) out[k] = x;
    }
  }
  lastByKey = out;
  return out;
}
const lastLine = (x) => (x ? html`최종 업데이트 <b>${dateTime(ms(x.at))}</b> (${ago(ms(x.at))}) · ${x.who}` : '업데이트 기록 없음');

export function render(el, params, ctx) {
  // each prototype twice: the sign-in screen and the home screen (?screen=home), so the
  // differences show without clicking through
  const SCREENS = [['login', '로그인'], ['home', '홈']];
  const src = (k, sc) => `${k}/?embed=1${sc === 'home' ? '&screen=home' : ''}${ctx.preview ? '&preview=1' : ''}`;
  const nav = (id) => html`<span class="fnav"><button class="btn btn-tertiary btn-sm" type="button" data-nav="back" data-k="${id}" disabled aria-label="뒤로 가기" title="뒤로 가기">‹</button><button class="btn btn-tertiary btn-sm" type="button" data-nav="fwd" data-k="${id}" disabled aria-label="앞으로 가기" title="앞으로 가기">›</button></span>`;
  const pair = (k, label, h) => html`<div class="fpair">${SCREENS.map(([sc, name]) => html`<figure class="fcell">
      <figcaption><span>${name}</span>${nav(`${k}-${sc}`)}</figcaption>
      <iframe src="${src(k, sc)}" data-fk="${k}-${sc}" title="${label} ${name} 화면" style="height:${h}px"></iframe></figure>`)}</div>`;
  function show(p) {
    const key = VARIANTS.some((v) => v[0] === p[0]) ? p[0] : '';
    const v = VARIANTS.find((x) => x[0] === key);
    const tabs = html`<nav class="tabs tabs-inline" aria-label="시안 선택">
        <a href="#/designs" aria-current="${key ? 'false' : 'page'}">전체 비교</a>
        ${VARIANTS.map(([k, label]) => html`<a href="#/designs/${k}" aria-current="${k === key ? 'page' : 'false'}">${label}</a>`)}
      </nav>${v ? html`<a class="btn btn-tertiary btn-sm" href="${key}/${ctx.preview ? '?preview=1' : ''}" target="_blank" rel="noopener">새 창 ${icon('external')}</a>` : ''}`;
    ctx.setHead({
      title: '디자인 시안', desc: v ? v[2] : ctx.route.desc,
      crumbs: v ? [['디자인 시안', '#/designs'], [v[1]]] : [['디자인 시안']],
      actions: tabs,
    });
    el.innerHTML = v ? html`<section class="box frame-box" aria-label="${v[1]}"><div class="box-head"><h2>${v[1]}</h2><span class="desc dupd" data-upd="${key}"></span></div>${pair(key, v[1], 640)}</section>`.s
      : html`<div class="compare">${VARIANTS.map(([k, label, desc]) => html`<section class="box">
          <div class="box-head"><h2>${label}</h2><span class="desc">${desc}<br><span class="dupd" data-upd="${k}"></span></span><div class="right"><a class="btn btn-tertiary btn-sm" href="#/designs/${k}">크게 보기</a></div></div>
          ${pair(k, label, H)}
        </section>`)}</div><p class="muted small dupd" data-upd="shared" style="margin-top:12px"></p>`.s;
    fillLast();
  }
  async function fillLast() {
    let last;
    try { last = await loadLast(ctx); } catch (e) { return; }
    el.querySelectorAll('[data-upd]').forEach((n) => {
      const x = last[n.dataset.upd];
      n.innerHTML = n.dataset.upd === 'shared'
        ? (x ? html`세 시안이 같이 쓰는 공통 파일(shared/): ${lastLine(x)}`.s : '')
        : lastLine(x).s;
      if (x) n.title = x.ko || x.text;
    });
  }
  const frameOf = (id) => el.querySelector(`iframe[data-fk="${id}"]`);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nav]'); if (!b || b.disabled) return;
    const w = frameOf(b.dataset.k)?.contentWindow;
    if (w && w.__protoNav) w.__protoNav[b.dataset.nav === 'back' ? 'back' : 'forward']();
  });
  const onMsg = (e) => {
    if (!e.data || e.data.coordiProto !== 'nav') return;
    for (const f of el.querySelectorAll('iframe')) {
      if (f.contentWindow !== e.source) continue;
      const k = f.dataset.fk;
      el.querySelectorAll(`[data-nav][data-k="${k}"]`).forEach((b) => { b.disabled = !(b.dataset.nav === 'back' ? e.data.back : e.data.fwd); });
    }
  };
  window.addEventListener('message', onMsg);
  show(params);
  return { update: show, cleanup() { window.removeEventListener('message', onMsg); } };
}
