// 버전 기록: every commit of the app and the web (copied by core-d/mobile/tool/changelog_sync.py).
//   요약 (default): day by day, the changes in plain Korean grouped by area — written by hand
//     (tool/changelog_ko.tsv) or, for commits without one, by the media Worker's AI (Workers AI).
//   자세히: time · change · files · who; a commit opens to its files, a file name filters to its history.
import { html, raw, num, dateTime, ago, badge, loading, empty, errorBox, pager, icon, $, $$ } from '../ui.js';
import { ms } from '../data.js';

const PAGE = 25;
const state = { q: '', who: 'all', repo: 'all', file: '', page: 1, mode: 'summary' };
const AREA_ORDER = ['마켓', '결제·정산', '도안 보기', '도안 인식', '홈·화면', '계정·로그인', '관리자 페이지', '디자인 시안', '출시·스토어', '서버·데이터', '문서', '웹사이트', '기타'];
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
const dayLabel = (t) => `${dayKey(t)} (${DAYS[new Date(t).getDay()]})`;
let aiRunning = false;
const WHERE = { app: '앱', web: '웹' };
const GITHUB = { app: 'https://github.com/sion-hyeop/core-d', web: 'https://github.com/sion-hyeop/coordi-landing' };
const STATUS = { A: ['추가', 'success'], M: ['수정', 'info'], D: ['삭제', 'danger'], R: ['이름 변경', 'warn'], C: ['복사', 'gray'] };
const open = new Set(); // commit ids shown with their files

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
        <label class="field grow"><span class="field-label">검색어</span><span class="search">${icon('search')}<input class="input" name="q" value="${state.q}" placeholder="변경사항 또는 파일 경로"></span></label>
        <label class="field"><span class="field-label">변경자</span><select class="select" name="who">
          ${[['all', '전체'], ...people.map((p) => [p, p])].map(([v, l]) => html`<option value="${v}" ${state.who === v ? raw('selected') : ''}>${l}</option>`)}</select></label>
        <label class="field"><span class="field-label">구분</span><select class="select" name="repo">
          ${[['all', '전체'], ['app', '앱'], ['web', '웹']].map(([v, l]) => html`<option value="${v}" ${state.repo === v ? raw('selected') : ''}>${l}</option>`)}</select></label>
        <div class="field"><span class="field-label">보기</span><div class="seg" role="tablist">
          ${[['summary', '한글 요약'], ['detail', '자세히 (파일)']].map(([v, l]) => html`<button type="button" role="tab" data-mode="${v}" aria-selected="${state.mode === v}">${l}</button>`)}</div></div>
      </form>
      <p class="muted small" id="aiNote" hidden></p>
      <section><div class="tbl-top" id="top"></div><div class="tbl-wrap" id="tw"></div><div id="pg"></div></section></div>`.s;
    const f = $('#f', el);
    f.addEventListener('submit', (e) => e.preventDefault());
    f.q.addEventListener('input', () => { state.q = f.q.value.trim().toLowerCase(); state.page = 1; draw(); });
    f.who.addEventListener('change', () => { state.who = f.who.value; state.page = 1; draw(); });
    f.repo.addEventListener('change', () => { state.repo = f.repo.value; state.page = 1; draw(); });
    $$('[data-mode]', el).forEach((b) => b.addEventListener('click', () => {
      state.mode = b.dataset.mode; state.page = 1;
      $$('[data-mode]', el).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      draw();
    }));

    const filesOf = (x) => Array.isArray(x.files) ? x.files : [];
    const fileKey = (x, path) => `${x.repo}:${path}`;

    function fileList(x) {
      const files = filesOf(x);
      if (!files.length) return html`<p class="muted small">파일 정보가 없어요 (병합 커밋이거나 동기화 전 기록이에요).</p>`;
      return html`<ul class="vfiles">${files.map((fl) => {
        const [label, tone] = STATUS[fl.status] || [fl.status, 'gray'];
        return html`<li>${badge(label, tone)}
          <button type="button" class="vfile" data-file="${fileKey(x, fl.path)}" title="이 파일의 변경 기록만 보기">${fl.path}</button>
          <span class="vnum">${fl.add ? html`<span class="plus">+${num(fl.add)}</span>` : ''}${fl.del ? html` <span class="minus">−${num(fl.del)}</span>` : ''}</span>
          ${GITHUB[x.repo] && fl.status !== 'D' ? html`<a class="vlink" href="${GITHUB[x.repo]}/blob/${x.hash}/${fl.path.split('/').map(encodeURIComponent).join('/')}" target="_blank" rel="noopener" title="이 버전의 파일 보기">${icon('external')}</a>` : ''}</li>`;
      })}${(x.fileCount || 0) > files.length ? html`<li class="muted small">외 ${num(x.fileCount - files.length)}개 파일</li>` : ''}</ul>`;
    }

    const matches = (x) => (state.who === 'all' || x.who === state.who) && (state.repo === 'all' || x.repo === state.repo)
      && (!state.q || String(x.text).toLowerCase().includes(state.q) || String(x.ko || '').toLowerCase().includes(state.q)
        || filesOf(x).some((fl) => fl.path.toLowerCase().includes(state.q)));

    function draw() { if (state.mode === 'summary' && !state.file) drawSummary(); else drawDetail(); }

    // ---- 한글 요약: one card per day, areas inside ----
    const DAY_PAGE = 7;
    function drawSummary() {
      const rows = items.filter(matches);
      const days = [];
      for (const x of rows) {
        const k = dayKey(ms(x.at));
        if (!days.length || days[days.length - 1].key !== k) days.push({ key: k, label: dayLabel(ms(x.at)), list: [] });
        days[days.length - 1].list.push(x);
      }
      state.page = Math.min(state.page, Math.max(1, Math.ceil(days.length / DAY_PAGE)));
      const slice = days.slice((state.page - 1) * DAY_PAGE, state.page * DAY_PAGE);
      $('#top', el).innerHTML = html`<span>변경 <b>${num(rows.length)}</b>건 · <b>${num(days.length)}</b>일</span>
        <span class="muted small">날짜별로 무엇이 바뀌었는지 영역마다 묶었어요. 커밋 단위로 보려면 '자세히'를 누르세요.</span>`.s;
      $('#tw', el).innerHTML = slice.length ? html`<div class="vdays">${slice.map((d) => {
        const groups = {};
        for (const x of d.list) (groups[x.area || '기타'] ||= []).push(x);
        const order = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length || AREA_ORDER.indexOf(a) - AREA_ORDER.indexOf(b));
        const app = d.list.filter((x) => x.repo === 'app').length;
        return html`<section class="box vday"><div class="box-head"><h2>${d.label}</h2>
            <span class="desc">${num(d.list.length)}건${app ? ` · 앱 ${app}` : ''}${d.list.length - app ? ` · 웹 ${d.list.length - app}` : ''} · ${[...new Set(d.list.map((x) => x.who))].join(', ')}</span></div>
          <div class="box-body vareas">${order.map((a) => html`<div class="varea"><h3>${a} <span class="n">${groups[a].length}</span></h3><ul>
            ${groups[a].map((x) => html`<li>${x.ko ? x.ko : html`<span class="muted" title="${x.text}">${x.text}</span> ${badge('요약 준비 중', 'gray')}`}
              ${x.koBy === 'ai' ? html`<span class="vai" title="AI가 쓴 요약이에요">AI</span>` : ''}</li>`)}</ul></div>`)}</div></section>`;
      })}</div>` .s : empty('기록이 없어요').s;
      const pg = $('#pg', el); pg.innerHTML = '';
      pg.appendChild(pager(days.length, state.page, DAY_PAGE, (p) => { state.page = p; draw(); window.scrollTo({ top: 0 }); }));
    }

    // ---- AI summaries for commits without one (newest first, a few batches per visit) ----
    async function fillSummaries() {
      if (aiRunning || !ctx.api.summarizeChangelog) return;
      const todo = items.filter((x) => !x.ko).slice(0, 40);
      if (!todo.length) return;
      aiRunning = true;
      const note = $('#aiNote', el);
      let done = 0;
      try {
        for (let i = 0; i < todo.length && alive; i += 8) {
          if (note) { note.hidden = false; note.textContent = `AI가 한글 요약을 만들고 있어요 (${done}/${todo.length})`; }
          const res = await ctx.api.summarizeChangelog(todo.slice(i, i + 8).map((x) => x.id));
          for (const r of res) {
            const x = items.find((y) => y.id === r.id);
            if (x && r.ko) { Object.assign(x, { ko: r.ko, area: r.area, koBy: r.koBy }); done++; }
          }
          if (alive) draw();
          if (res.some((r) => r.error === 'ai unavailable')) throw new Error('오늘 무료 사용량을 다 썼거나 AI가 바빠요');
        }
        if (note) note.hidden = true;
      } catch (e) {
        if (note) { note.hidden = false; note.textContent = `AI 요약을 잠시 멈췄어요: ${e.message}. 다음에 이 탭을 열면 이어서 만들어요.`; }
      } finally { aiRunning = false; }
    }

    function drawDetail() {
      const [fRepo, ...fPath] = state.file ? state.file.split(':') : [];
      const filePath = fPath.join(':');
      const rows = items.filter((x) => matches(x) && (!state.file || (x.repo === fRepo && filesOf(x).some((fl) => fl.path === filePath))));
      state.page = Math.min(state.page, Math.max(1, Math.ceil(rows.length / PAGE)));
      const slice = rows.slice((state.page - 1) * PAGE, state.page * PAGE);
      $('#top', el).innerHTML = html`<span>변경 <b>${num(rows.length)}</b>건
        ${state.file ? html`<span class="vchip">${badge(WHERE[fRepo] || fRepo, 'gray')} <b>${filePath}</b> 의 기록 <button type="button" id="clearFile" aria-label="파일 필터 지우기">✕</button></span>` : ''}</span>
        <span class="muted small">커밋을 누르면 바뀐 파일이 보이고, 파일 이름을 누르면 그 파일의 기록만 모아 봐요.</span>`.s;
      $('#tw', el).innerHTML = html`<table class="tbl vtbl" style="min-width:760px"><caption class="sr-only">버전 기록</caption>
        <thead><tr><th scope="col" class="l" style="width:190px">시각</th><th scope="col" class="l">변경사항</th><th scope="col" style="width:150px">파일</th><th scope="col" style="width:100px">변경자</th></tr></thead>
        <tbody>${slice.length ? slice.map((x) => {
          const isOpen = open.has(x.id) || !!state.file;
          const n = x.fileCount ?? filesOf(x).length;
          return html`<tr class="vrow ${isOpen ? 'open' : ''}" data-id="${x.id}">
            <td class="l num nowrap">${dateTime(ms(x.at))}<span class="sub">${ago(ms(x.at))}</span></td>
            <td class="l">${badge(WHERE[x.repo] || x.repo, x.repo === 'app' ? 'info' : 'gray')} ${x.ko ? html`<b>${x.ko}</b><span class="sub">${x.text}</span>` : x.text}
              ${x.hash && GITHUB[x.repo] ? html`<a class="vhash" href="${GITHUB[x.repo]}/commit/${x.hash}" target="_blank" rel="noopener" title="GitHub에서 커밋 보기">${x.hash}</a>` : ''}</td>
            <td><button type="button" class="vtoggle" data-toggle="${x.id}" aria-expanded="${isOpen}" ${n ? '' : raw('disabled')}>
              ${n ? html`${num(n)}개 <span class="plus">+${num(x.added || 0)}</span> <span class="minus">−${num(x.removed || 0)}</span>` : '—'}</button></td>
            <td>${badge(x.who, x.who === '상협' ? 'success' : 'warn')}</td></tr>
            ${isOpen ? html`<tr class="vdetail"><td></td><td colspan="3">${fileList(x)}</td></tr>` : ''}`;
        })
        : html`<tr class="tbl-empty"><td colspan="4">${empty('기록이 없어요')}</td></tr>`}</tbody></table>`.s;
      $$('[data-toggle]', el).forEach((b) => b.addEventListener('click', () => {
        const id = b.dataset.toggle;
        if (open.has(id)) open.delete(id); else open.add(id);
        draw();
      }));
      $$('[data-file]', el).forEach((b) => b.addEventListener('click', () => { state.file = b.dataset.file; state.page = 1; draw(); window.scrollTo({ top: 0 }); }));
      $('#clearFile', el)?.addEventListener('click', () => { state.file = ''; state.page = 1; draw(); });
      const pg = $('#pg', el); pg.innerHTML = '';
      pg.appendChild(pager(rows.length, state.page, PAGE, (p) => { state.page = p; draw(); }));
    }
    draw();
    fillSummaries();
  })();
  return { cleanup() { alive = false; } };
}
