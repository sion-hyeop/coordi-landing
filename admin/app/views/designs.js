// 디자인 시안: interactive prototypes of the app (c/ is the current app, a/ and b/ start as copies),
// each in an iframe with ?embed=1 (no page header). Everything inside is clickable like the app.
import { html, icon } from '../ui.js';

const VARIANTS = [
  ['c', '시안 C · 지금 앱', '지금 앱 디자인으로 고정한 시안'],
  ['a', '시안 A', '시안 C에서 복사한 시작점'],
  ['b', '시안 B', '시안 C에서 복사한 시작점'],
];
const H = 430;

export function render(el, params, ctx) {
  const src = (k) => `${k}/?embed=1${ctx.preview ? '&preview=1' : ''}`;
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
    const nav = (k) => html`<button class="btn btn-tertiary btn-sm" type="button" data-nav="back" data-k="${k}" disabled aria-label="뒤로 가기" title="뒤로 가기">‹ 뒤로</button>
      <button class="btn btn-tertiary btn-sm" type="button" data-nav="fwd" data-k="${k}" disabled aria-label="앞으로 가기" title="앞으로 가기">앞으로 ›</button>`;
    el.innerHTML = v ? html`<section class="box frame-box" aria-label="${v[1]}"><div class="box-head"><h2>${v[1]}</h2><div class="right">${nav(key)}</div></div><iframe src="${src(key)}" title="${v[1]} 화면" style="height:${H}px"></iframe></section>`.s
      : html`<div class="compare">${VARIANTS.map(([k, label, desc]) => html`<section class="box">
          <div class="box-head"><h2>${label}</h2><span class="desc">${desc}</span><div class="right">${nav(k)}<a class="btn btn-tertiary btn-sm" href="#/designs/${k}">크게 보기</a></div></div>
          <iframe src="${src(k)}" title="${label} 화면" style="height:${H}px"></iframe>
        </section>`)}</div>`.s;
  }
  const frameOf = (k) => el.querySelector(`iframe[src^="${k}/"]`);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nav]'); if (!b || b.disabled) return;
    const w = frameOf(b.dataset.k)?.contentWindow;
    if (w && w.__protoNav) w.__protoNav[b.dataset.nav === 'back' ? 'back' : 'forward']();
  });
  const onMsg = (e) => {
    if (!e.data || e.data.coordiProto !== 'nav') return;
    for (const f of el.querySelectorAll('iframe')) {
      if (f.contentWindow !== e.source) continue;
      const k = f.getAttribute('src').split('/')[0];
      el.querySelectorAll(`[data-nav][data-k="${k}"]`).forEach((b) => { b.disabled = !(b.dataset.nav === 'back' ? e.data.back : e.data.fwd); });
    }
  };
  window.addEventListener('message', onMsg);
  show(params);
  return { update: show, cleanup() { window.removeEventListener('message', onMsg); } };
}
