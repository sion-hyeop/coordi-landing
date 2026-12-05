// 디자인 시안: interactive prototypes of the app (c/ is the current app, a/ and b/ start as copies),
// each in an iframe with ?embed=1 (no page header). Everything inside is clickable like the app.
import { html, icon } from '../ui.js';

const VARIANTS = [
  ['c', '시안 C · 지금 앱', '지금 앱 디자인으로 고정한 시안'],
  ['a', '시안 A', '시안 C에서 복사한 시작점'],
  ['b', '시안 B', '시안 C에서 복사한 시작점'],
];
const H = 860;

export function render(el, params, ctx) {
  const src = (k) => `${k}/?embed=1${ctx.preview ? '&preview=1' : ''}`;
  function show(p) {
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
      ${v ? html`<section class="box frame-box" aria-label="${v[1]}"><iframe src="${src(key)}" title="${v[1]} 화면" style="height:${H}px"></iframe></section>`
      : html`<div class="notice notice-gray"><p>실제 앱처럼 한 화면에서 로그인 · 홈 · 도안 보기 · 마켓 · 단추 · 문의하기를 직접 눌러 볼 수 있어요. 시안 A·B는 시안 C에서 복사한 시작점이고,
          각 폴더의 <code>theme.css</code>(색·모서리·글꼴 값)를 바꿔 새 시안을 만들어요. 화면 동작은 <code>shared/proto.js</code>를 함께 써요.</p></div>
        <div class="compare">${VARIANTS.map(([k, label, desc]) => html`<section class="box">
          <div class="box-head"><h2>${label}</h2><span class="desc">${desc}</span><div class="right"><a class="btn btn-tertiary btn-sm" href="#/designs/${k}">크게 보기</a></div></div>
          <iframe src="${src(k)}" title="${label} 화면" style="height:${H}px"></iframe>
        </section>`)}</div>`}
    </div>`.s;
  }
  show(params);
  return { update: show, cleanup() {} };
}
