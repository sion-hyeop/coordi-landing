// 버전 기록: every commit of the app and the web (copied by core-d/mobile/tool/changelog_sync.py)
// as time · change · who, newest first.
import { html, raw, num, dateTime, ago, badge, loading, empty, errorBox, pager, icon, $ } from '../ui.js';
import { ms } from '../data.js';

const PAGE = 25;
const state = { q: '', who: 'all', repo: 'all', page: 1 };
const WHERE = { app: '앱', web: '웹' };

export function render(el, params, ctx) {
  let alive = true;
  (async () => {
    el.innerHTML = loading().s;
    let items;
    try { items = await ctx.api.listChangelog(); } catch (e) { if (alive) el.innerHTML = errorBox(e).s; return; }
    if (!alive) return;
    const people = [...new Set(items.map((x) => x.who))];
    el.innerHTML = html`<div class="stack">
      <form class="filters" id="f" role="search">
        <label class="field grow"><span class="field-label">검색어</span><span class="search">${icon('search')}<input class="input" name="q" value="${state.q}" placeholder="변경사항 검색"></span></label>
        <label class="field"><span class="field-label">변경자</span><select class="select" name="who">
          ${[['all', '전체'], ...people.map((p) => [p, p])].map(([v, l]) => html`<option value="${v}" ${state.who === v ? raw('selected') : ''}>${l}</option>`)}</select></label>
        <label class="field"><span class="field-label">구분</span><select class="select" name="repo">
          ${[['all', '전체'], ['app', '앱'], ['web', '웹']].map(([v, l]) => html`<option value="${v}" ${state.repo === v ? raw('selected') : ''}>${l}</option>`)}</select></label>
      </form>
      <section><div class="tbl-top" id="top"></div><div class="tbl-wrap" id="tw"></div><div id="pg"></div></section></div>`.s;
    const f = $('#f', el);
    f.addEventListener('submit', (e) => e.preventDefault());
    f.q.addEventListener('input', () => { state.q = f.q.value.trim().toLowerCase(); state.page = 1; draw(); });
    f.who.addEventListener('change', () => { state.who = f.who.value; state.page = 1; draw(); });
    f.repo.addEventListener('change', () => { state.repo = f.repo.value; state.page = 1; draw(); });

    function draw() {
      const rows = items.filter((x) => (state.who === 'all' || x.who === state.who) && (state.repo === 'all' || x.repo === state.repo)
        && (!state.q || String(x.text).toLowerCase().includes(state.q)));
      state.page = Math.min(state.page, Math.max(1, Math.ceil(rows.length / PAGE)));
      const slice = rows.slice((state.page - 1) * PAGE, state.page * PAGE);
      $('#top', el).innerHTML = html`<span>변경 <b>${num(rows.length)}</b>건</span>`.s;
      $('#tw', el).innerHTML = html`<table class="tbl" style="min-width:720px"><caption class="sr-only">버전 기록</caption>
        <thead><tr><th scope="col" class="l" style="width:190px">시각</th><th scope="col" class="l">변경사항</th><th scope="col" style="width:110px">변경자</th></tr></thead>
        <tbody>${slice.length ? slice.map((x) => html`<tr>
          <td class="l num nowrap">${dateTime(ms(x.at))}<span class="sub">${ago(ms(x.at))}</span></td>
          <td class="l">${badge(WHERE[x.repo] || x.repo, x.repo === 'app' ? 'info' : 'gray')} ${x.text}</td>
          <td>${badge(x.who, x.who === '상협' ? 'success' : 'warn')}</td></tr>`)
        : html`<tr class="tbl-empty"><td colspan="3">${empty('기록이 없어요')}</td></tr>`}</tbody></table>`.s;
      const pg = $('#pg', el); pg.innerHTML = '';
      pg.appendChild(pager(rows.length, state.page, PAGE, (p) => { state.page = p; draw(); }));
    }
    draw();
  })();
  return { cleanup() { alive = false; } };
}
