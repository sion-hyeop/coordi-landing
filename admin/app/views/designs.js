// 디자인 시안: the existing mockup pages (current/, a/, b/, c/) shown inside the console.
// Each page is loaded in an iframe with ?embed=1 (no page header) and reports its height.
import { html, icon, $, $$ } from '../ui.js';

const VARIANTS = [
  ['current', '현재 디자인', '지금 앱 화면을 웹으로 옮긴 기준안'],
  ['a', '시안 A', 'theme.css · screens.css를 바꿔 만드는 시안 자리'],
  ['b', '시안 B', 'theme.css · screens.css를 바꿔 만드는 시안 자리'],
  ['c', '시안 C', 'theme.css · screens.css를 바꿔 만드는 시안 자리'],
];
const VIRTUAL_W = 1400; // width the comparison thumbnails are laid out at before scaling

export function render(el, params, ctx) {
  let ro = null;
  const onMsg = (e) => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'coordi-frame') return;
    $$('iframe', el).forEach((f) => {
      if (f.contentWindow !== e.source) return;
      f.dataset.h = e.data.height;
      if (f.closest('.scaler')) fit(); else f.style.height = `${e.data.height}px`;
    });
  };
  window.addEventListener('message', onMsg);
  const src = (k) => `${k}/?embed=1${ctx.preview ? '&preview=1' : ''}`;

  function fit() {
    $$('.scaler', el).forEach((s) => {
      const f = s.querySelector('iframe'), k = s.clientWidth / VIRTUAL_W, h = Number(f.dataset.h) || 980;
      f.style.transform = `scale(${k})`; f.style.height = `${h}px`; s.style.height = `${Math.ceil(h * k)}px`;
    });
  }

  function show(p) {
    if (ro) { ro.disconnect(); ro = null; }
    const key = VARIANTS.some((v) => v[0] === p[0]) ? p[0] : '';
    const v = VARIANTS.find((x) => x[0] === key);
    ctx.setHead({
      title: v ? v[1] : '디자인 시안', desc: v ? v[2] : ctx.route.desc,
      crumbs: v ? [['디자인 시안', '#/designs'], [v[1]]] : [['디자인 시안']],
      actions: v ? html`<a class="btn btn-tertiary" href="${key}/${ctx.preview ? '?preview=1' : ''}" target="_blank" rel="noopener">새 창에서 보기 ${icon('external')}</a>` : '',
    });
    el.innerHTML = html`<div class="stack">
      <nav class="tabs" aria-label="시안 선택">
        <a href="#/designs" aria-current="${key ? 'false' : 'page'}">전체 비교</a>
        ${VARIANTS.map(([k, label]) => html`<a href="#/designs/${k}" aria-current="${k === key ? 'page' : 'false'}">${label}</a>`)}
      </nav>
      ${v ? html`<section class="box frame-box" aria-label="${v[1]}"><iframe src="${src(key)}" title="${v[1]} 화면" style="height:720px"></iframe></section>`
      : html`<div class="notice notice-gray"><p>로그인 · 홈 · 도안 보기 세 화면을 시안별로 비교해요. 시안은 각 폴더의 <code>theme.css</code>(색·모서리·글꼴 같은 토큰)와
          <code>screens.css</code>(배치)를 고쳐 만들어요. 차트 무늬는 코드로 만든 그림이에요.</p></div>
        <div class="compare">${VARIANTS.map(([k, label, desc]) => html`<section class="box">
          <div class="box-head"><h2>${label}</h2><span class="desc">${desc}</span><div class="right"><a class="btn btn-tertiary btn-sm" href="#/designs/${k}">크게 보기</a></div></div>
          <div class="scaler"><iframe src="${src(k)}" title="${label} 미리보기" loading="lazy" tabindex="-1"></iframe><a class="scaler-link" href="#/designs/${k}" aria-label="${label} 크게 보기"></a></div>
        </section>`)}</div>`}
    </div>`.s;
    if (!v) {
      fit();
      ro = new ResizeObserver(fit);
      $$('.scaler', el).forEach((s) => ro.observe(s));
    }
  }
  show(params);
  return { update: show, cleanup: () => { window.removeEventListener('message', onMsg); if (ro) ro.disconnect(); } };
}
