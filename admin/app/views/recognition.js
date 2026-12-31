// 도안 인식: what the apps find the charts of a pattern with. Its numbers and a script (규칙 코드) are changed here, tried on PDFs
// beside what the apps use now, and published for all apps at once. What stands in the editor is a draft of this browser:
// it outlives a reload, and no app sees it. ../recognition.js has everything that works without a page.
import { html, raw, num, dateTime, ago, loading, empty, errorBox, fold, toast, dialog, $, $$ } from '../ui.js';
import { GROUPS, TEXT, ASKED, NOTHING, labelOf, problem, rulesOf, keyOf, linesOf, moved, gist, told, measure, ranges, sumUp, result, draftStore, draftOf, loadEngine, engineAside, pdfiumAt, samples, startTrial, progress } from '../recognition.js';
import { guide } from '../recognition-guide.js';

const MAX_SCRIPT = 20000; // DetectRules.maxScript
const store = draftStore();

const BROKEN = {
  password: '비밀번호가 걸린 PDF예요. 비밀번호를 푼 파일로 시험해 주세요.',
  unreadable: '열 수 없는 파일이에요. 깨졌거나 PDF가 아니에요.',
  pdfium: 'PDF를 읽는 프로그램을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시험해 주세요.',
  moved: '고른 뒤에 바뀌었거나 옮겨진 파일이에요. 다시 골라 주세요.',
  page: '이 쪽은 깨져서 열리지 않아요.',
};
const broken = (e) => BROKEN[e] || `읽지 못했어요. (${e})`;
const fromTo = (x) => html`<li>${labelOf(x.name)} <b>${x.from} → ${x.to}</b></li>`;
const linesIs = (script) => (script ? `${num(linesOf(script))}줄` : '없음');
/** What rules change about others. */
const changes = (was, next, list) => html`<ul class="rec-moves">${moved(was, next, list).map(fromTo)}${next.script === was.script ? '' : html`<li>규칙 코드 <b>${linesIs(was.script)} → ${linesIs(next.script)}</b></li>`}</ul>`;
const lineOf = ({ line, message }) => (line ? `${line}번째 줄: ${message}` : message);
const copy = (text, what) => navigator.clipboard.writeText(text).then(() => toast(`${what} 복사했어요`), () => toast('복사하지 못했어요. 글을 직접 골라서 복사해 주세요.', 'err'));

// ---------- the numbers ----------
const field = (v) => {
  const [label, unit, what, more, less] = TEXT[v.name] || [v.name, '', '', '', ''], id = `n-${v.name}`;
  return html`<div class="rec-num" data-name="${v.name}">
    <div><label for="${id}">${label}</label><p id="${id}-d">${what}</p>
      <dl><dt>크게 하면</dt><dd>${more}</dd><dt>작게 하면</dt><dd>${less}</dd></dl></div>
    <div class="rec-set"><span class="rec-in"><input class="input" id="${id}" inputmode="decimal" autocomplete="off" aria-describedby="${id}-e ${id}-r ${id}-d"> ${unit}</span>
      <p id="${id}-r">기본 ${v.initial} · ${v.min}~${v.max}<span class="rec-now"></span></p>
      <p class="rec-bad" id="${id}-e" role="alert"></p>
      <button type="button" class="btn btn-text" aria-label="${label}: 기본으로">기본으로</button></div></div>`;
};
const groupsOf = (list) => {
  const known = GROUPS.map((g) => ({ ...g, list: Object.keys(g.items).flatMap((name) => list.filter((v) => v.name === name)) })), rest = list.filter((v) => !TEXT[v.name]);
  return rest.length ? [...known, { title: '그 밖의 숫자', about: '', list: rest }] : known;
};

// ---------- the script ----------
/** Tab indents and Shift+Tab takes it back, for all marked lines. After Esc the next Tab leaves the field. */
function indents(area) {
  let leave = false;
  const type = (text) => { if (!document.execCommand('insertText', false, text)) { area.setRangeText(text, area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input', { bubbles: true })); } };
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Shift') return;
    if (e.key !== 'Tab' || leave) { leave = e.key === 'Escape'; return; }
    e.preventDefault();
    const { value, selectionStart: a, selectionEnd: b } = area;
    if (a === b && !e.shiftKey) { type('  '); return; }
    const from = value.lastIndexOf('\n', a - 1) + 1, lines = value.slice(from, b).replace(e.shiftKey ? /^ {1,2}/gm : /^/gm, e.shiftKey ? '' : '  ');
    area.setSelectionRange(from, b);
    type(lines);
    if (a !== b) area.setSelectionRange(from, from + lines.length);
  });
}

// ---------- a page of the trial ----------
const box = ([x0, y0, x1, y1], cls) => `<rect class="${cls}"${cls === 'm-gone' ? ' fill="url(#rec-hatch)"' : ''} x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`;
const spans = (row, cls) => row.spans.map(([x0, x1]) => box([x0, row.y0, x1, row.y1], cls)).join('');
/** Both readings, over the picture of the page: light grey is what both have, dark what only the draft has there, hatched
 *  what only the apps have there now. Both at once: a row that has moved. */
function marks({ draft, charts }) {
  const rows = charts.flatMap((c) => c.rows).map(({ now: a, draft: b, change }) =>
    (!a || !b || change.includes('place') ? (a ? spans(a, 'm-gone') : '') + (b ? spans(b, 'm-new') : '') : spans(b, change.includes('cells') ? 'm-cells' : 'm-same')));
  return `<svg viewBox="0 0 ${draft.w} ${draft.h}" aria-hidden="true">${rows.join('')}${charts.map((c) => box((c.draft || c.now).bbox, `m-${c.state}-box`)).join('')}</svg>`;
}
const became = ({ state, now, draft, rows }) => (state === 'new' ? '새로 찾음' : state === 'gone' ? '이제 못 찾음' : state === 'same' ? ''
  : now.rows.length !== draft.rows.length ? `${num(now.rows.length)}단 → ${num(draft.rows.length)}단` : rows.some((r) => r.change.includes('num')) ? '단 번호 달라짐' : '달라짐');
const tag = (c) => [`차트 ${c.n}`, became(c)].filter(Boolean).join(' · ');
/** The page with everything drawn on it but its picture, which [paint] brings. */
const sheet = (p) => html`<span class="rec-sheet" style="aspect-ratio:${p.draft.w}/${p.draft.h}"><canvas></canvas>${raw(marks(p))}${p.charts.map((c) => {
  const [x0, y0] = (c.draft || c.now).bbox, top = (100 * y0) / p.draft.h;
  return html`<span class="rec-tag rec-tag-${c.state} ${top < 4 ? 'in' : ''}" style="left:${(100 * x0) / p.draft.w}%;top:${top}%">${tag(c)}</span>`;
})}</span>`;
async function paint(trial, p, canvas, width) {
  const picture = await trial.picture(p, Math.round(width));
  canvas.width = picture.width;
  canvas.height = picture.height;
  const to = canvas.getContext('2d');
  if (picture instanceof ImageData) to.putImageData(picture, 0, 0); else to.drawImage(picture, 0, 0);
}
/** A page over the whole window; a click shows it larger. */
function openPage(trial, p, title) {
  const d = document.createElement('dialog');
  d.className = 'photo-view rec-view';
  d.setAttribute('aria-labelledby', 'rvt');
  d.innerHTML = html`<div class="photo-bar"><h2 id="rvt">${title}</h2><button class="btn btn-tertiary" type="button" id="rvx" autofocus>닫기</button></div>
    <div class="photo-box" id="rvb"><button type="button" aria-label="더 크게 보기" aria-pressed="false" style="--w:${p.draft.w};--h:${p.draft.h}">${sheet(p)}</button></div>`.s;
  document.body.appendChild(d);
  const view = $('#rvb', d), pic = $('button', view);
  $('#rvx', d).addEventListener('click', () => d.close());
  pic.addEventListener('click', (e) => {
    const r = pic.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    pic.setAttribute('aria-pressed', String(pic.getAttribute('aria-pressed') !== 'true'));
    view.scrollTo(x * pic.offsetWidth - view.clientWidth / 2, y * pic.offsetHeight - view.clientHeight / 2); // what was clicked stays in sight
  });
  d.addEventListener('close', () => d.remove());
  d.showModal();
  paint(trial, p, $('canvas', d), Math.min(2400, p.draft.w * 2.5)).catch(() => {});
  return d;
}

export function render(el, params, ctx) {
  let alive = true, live = null, past = [], engine = null, list = [], draft = null, kept = true;
  let wrong = null, checking = 0; // what the engine says about the script
  let files = [], from = '', trial = null, shown = 0, large = null, saving = false; // shown: how many pages of the trial are drawn
  const q = (s) => $(s, el);
  const now = () => ({ values: live?.values || {}, script: live?.script || '' }), rev = () => live?.rev || 0, rules = () => rulesOf(draft, list);
  const differs = () => keyOf(rules()) !== keyOf(now());

  el.innerHTML = loading().s;
  start();
  async function start() {
    try { [live, past] = await Promise.all([ctx.api.getDetect(), ctx.api.listDetect()]); } catch (e) { if (alive) again(e, '규칙을 불러오지 못했어요'); return; }
    if (!alive) return;
    draft = store.get() || draftOf({ ...now(), rev: rev() });
    el.innerHTML = html`<div class="rec stack">
      <svg class="rec-defs" aria-hidden="true"><pattern id="rec-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="5"/></pattern></svg>
      <section class="box box-body rec-live" id="recLive" aria-label="지금 앱이 쓰는 규칙"></section>
      <div class="stack" id="recWork">${loading('인식 프로그램을 불러오고 있어요')}</div>
      <section class="box" aria-labelledby="recPastT"><div class="box-head"><h2 id="recPastT">지난 규칙</h2><span class="desc">잘못 올렸으면 전에 쓰던 규칙을 편집기에 넣고 다시 올리세요. 앱에 바로 전해져요.</span></div><div id="recPast"></div></section>
    </div>`.s;
    q('#recPast').addEventListener('click', (e) => {
      const b = e.target.closest('[data-use]');
      if (b) put(b.dataset.use === '0' ? NOTHING : past.find((r) => String(r.rev) === b.dataset.use), b.dataset.use === '0' ? '기본 인식을' : `${b.dataset.use}번 규칙을`);
    });
    drawLive();
    drawPast();
    work();
  }
  function again(e, what, box = el, go = start) {
    box.innerHTML = html`${errorBox(e, what)}<div class="btn-row"><button type="button" class="btn btn-tertiary">다시 시도</button></div>`.s;
    $('button', box).addEventListener('click', () => { box.innerHTML = loading().s; go(); });
  }
  /** What is stored now. */
  async function refresh() {
    [live, past] = await Promise.all([ctx.api.getDetect(), ctx.api.listDetect()]);
    if (!alive) return;
    drawLive();
    drawPast();
  }

  // ---------- what the apps use, and what they have used ----------
  const contents = (r) => {
    const values = moved(NOTHING, r, list), script = linesOf(r.script);
    return html`${values.length ? html`<ul class="rec-moves">${values.map(fromTo)}</ul>` : ''}${script ? html`<details class="rec-more"><summary>규칙 코드 ${num(script)}줄</summary><pre tabindex="0" aria-label="규칙 코드">${r.script}</pre></details>` : ''}`;
  };
  function drawLive() {
    const plain = keyOf(now()) === keyOf(NOTHING);
    q('#recLive').innerHTML = html`<p class="rec-kicker">지금 앱이 쓰는 규칙</p>
      <h2>${live ? `${live.rev}번 규칙` : '앱에 들어 있는 기본 인식'}</h2>
      ${live ? html`<p>${dateTime(live.updatedAt)}부터 (${ago(live.updatedAt)}) · ${gist(now())}</p>` : html`<p>아직 올린 규칙이 없어요.</p>`}
      ${past[0]?.rev === rev() && past[0]?.note ? html`<p class="rec-note">${past[0].note}</p>` : ''}
      ${plain ? '' : contents(now())}
      <div class="rec-who">${fold('앱 1.4.3부터와 웹앱이 따라요', html`<p>규칙을 올리면 열려 있는 앱에도 바로 전해지고, 그다음에 읽는 도안부터 써요. 더 오래된 앱은 늘 기본 인식을 써요.</p>`)}</div>`.s;
  }
  function drawPast() {
    q('#recPast').innerHTML = html`<ol class="rec-past">${past.map((r) => html`<li><details>
        <summary><b>${r.rev}번</b><span class="num">${dateTime(r.at)}</span><span class="rec-said">${r.note || html`<i>메모 없음</i>`}${r.rev === rev() ? html` <em>지금 앱이 써요</em>` : ''}</span><span class="rec-gist">${gist(r)}</span></summary>
        <div>${contents(r)}<p>${r.reread ? '이미 저장된 도안도 다시 읽게 했어요.' : '새로 읽는 도안부터 썼어요.'}</p>
          <button type="button" class="btn btn-tertiary btn-sm" data-use="${r.rev}">편집기에 넣기</button></div></details></li>`)}
      <li class="rec-first"><span>앱에 들어 있는 기본 인식</span><button type="button" class="btn btn-tertiary btn-sm" data-use="0">기본 인식으로 되돌리기</button></li></ol>`.s;
  }

  // ---------- the editor ----------
  async function work() {
    try { engine = await loadEngine(); } catch (e) {
      if (alive) again(new Error(`인터넷 연결을 확인하고 다시 시도해 주세요. 계속 안 되면 관리자 페이지에 이 파일이 배포됐는지 확인해야 해요. (${e.message})`), '인식 프로그램을 불러오지 못했어요', q('#recWork'), work);
      return;
    }
    if (!alive) return;
    list = engine.values;
    drawLive(); // now the numbers have names and built-in values
    drawPast();
    q('#recWork').innerHTML = html`
      <section class="box" aria-labelledby="recNumT"><div class="box-head"><h2 id="recNumT">숫자</h2><span class="desc">앱의 인식이 쓰는 숫자 ${list.length}개예요. 고치고 싶은 문제를 펼쳐 보세요.</span>
        <div class="right"><button type="button" class="btn btn-tertiary btn-sm" id="recAll">모두 기본으로</button></div></div>
        <div id="recNumbers">${groupsOf(list).map((g) => html`<details class="rec-group"><summary>${g.title}<span></span></summary>${g.about ? html`<p class="rec-about">${g.about}</p>` : ''}${g.list.map(field)}</details>`)}</div></section>
      <section class="box" aria-labelledby="recCodeT"><div class="box-head"><h2 id="recCodeT">규칙 코드</h2><span class="desc">숫자로 안 되는 일을 할 때 써요. AI나 개발자에게 받아서 붙여 넣으세요. 비워 두면 숫자만 써요.</span></div>
        <div class="box-body"><div class="rec-code"><pre aria-hidden="true"></pre><textarea id="recCode" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" aria-labelledby="recCodeT" aria-describedby="recCodeSays recCodeKeys"></textarea></div>
          <div class="rec-under"><p id="recCodeSays" role="status"></p><p id="recCodeKeys">Tab은 들여쓰기예요. Esc를 누르고 Tab을 누르면 밖으로 나가요.</p></div>
          <details class="rec-more" id="recGuide"><summary>규칙 코드 설명서</summary><p>설명서를 복사해서 AI에게 주고, 맨 끝에 바라는 것을 적으세요. 지금 편집기에 있는 규칙도 함께 들어 있어요. 받은 코드는 여기에 붙여 넣고 꼭 시험해 보세요.</p>
            <div class="btn-row"><button type="button" class="btn btn-tertiary btn-sm">설명서 복사</button></div><pre tabindex="0" aria-label="규칙 코드 설명서"></pre></details></div></section>
      <section class="box" id="recTry" aria-labelledby="recTryT"><div class="box-head"><h2 id="recTryT">시험하기</h2><span class="desc">쪽마다 지금 앱의 규칙과 편집기의 규칙으로 한 번씩 읽어서 비교해요.</span></div>
        <div class="box-body"><div class="btn-row"><label class="btn btn-tertiary rec-file">PDF 고르기<input type="file" class="sr-only" id="recPdf" accept="application/pdf,.pdf" multiple></label>
          <button type="button" class="btn btn-tertiary" id="recSamples">앱의 예시 도안</button><button type="button" class="btn btn-primary" id="recGo">시험하기</button></div>
          <p class="rec-under">PDF는 이 브라우저 안에서만 읽어요. 어디에도 보내거나 저장하지 않아요. 휴대폰 앱은 단 끝에서 한 코쯤 다르게 셀 수 있어요.</p><p id="recFiles"></p><div id="recTrial"></div></div></section>
      <section class="box" id="recPublish" aria-labelledby="recPubT"><div class="box-head"><h2 id="recPubT">앱에 올리기</h2></div><div class="box-body">
        <div id="recChanges"></div>
        <label class="field"><span class="field-label">메모</span><input class="input" id="recNote" maxlength="200" placeholder="무엇을 왜 바꿨는지 적어 두면 나중에 찾기 쉬워요" aria-describedby="recNoteHelp"></label>
        <p class="rec-under" id="recNoteHelp">메모와 규칙 코드는 누구나 읽을 수 있는 곳에 저장돼요. 이름, 이메일, 파일 이름처럼 누군가를 알 수 있는 것은 적지 마세요.</p>
        <label class="rec-check"><input type="checkbox" id="recReread"><span><b>이미 저장된 도안도 다음에 열 때 다시 읽기</b><br>도안마다 몇 초씩 걸려요. 체크한 단, 필기, 직접 고친 차트는 그대로 있어요. 끄면 새로 읽는 도안부터 써요. 단 번호가 바뀌는 규칙이면, 1.4.2까지의 앱을 함께 쓰는 사람은 그 앱에서 체크가 다른 단에 보여요.</span></label>
        <div id="recSaid" role="alert"></div>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="recPut" aria-describedby="recWhy">앱에 올리기</button><span id="recWhy"></span>
          ${ctx.preview ? raw('<button type="button" class="btn btn-text" id="recOther">미리보기: 다른 관리자가 올린 척하기</button>') : ''}</div></div></section>
      <div class="rec-bar" id="recBar" role="region" aria-label="초안"><p><b>초안</b><span></span></p><div class="btn-row"><button type="button" class="btn btn-text" id="recDrop">버리기</button><button type="button" class="btn btn-tertiary btn-sm" id="recToTry">시험하기</button><button type="button" class="btn btn-primary btn-sm" id="recToPut">올리기</button></div></div>`.s;

    q('#recNumbers').addEventListener('input', (e) => { draft.numbers[e.target.closest('.rec-num').dataset.name] = e.target.value; edited(); });
    q('#recNumbers').addEventListener('click', (e) => { if (e.target.closest('.btn-text')) reset([e.target.closest('.rec-num').dataset.name]); });
    q('#recAll').addEventListener('click', () => reset(Object.keys(draft.numbers)));
    const code = q('#recCode'), gutter = q('.rec-code pre');
    indents(code);
    code.addEventListener('scroll', () => { gutter.scrollTop = code.scrollTop; }, { passive: true });
    code.addEventListener('input', () => {
      draft.script = code.value;
      lines();
      clearTimeout(checking);
      checking = setTimeout(() => { if (alive) { check(); drawState(); } }, 250);
      edited();
    });
    q('#recCodeSays').addEventListener('click', (e) => { if (e.target.closest('button')) toLine(wrong.line); });
    q('#recGuide').addEventListener('toggle', () => { q('#recGuide pre').textContent = q('#recGuide').open ? guide(list, rules()) : ''; });
    q('#recGuide button').addEventListener('click', () => copy(guide(list, rules()), '설명서를'));

    q('#recPdf').addEventListener('change', (e) => { choose([...e.target.files].map((f) => ({ name: f.name, bytes: () => f.arrayBuffer() }))); e.target.value = ''; });
    q('#recSamples').addEventListener('click', async () => {
      try { const all = await samples(); if (alive) choose(all, '앱의 예시 도안'); } catch (e) { toast('예시 도안을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.', 'err'); }
    });
    q('#recGo').addEventListener('click', run);
    q('#recTrial').addEventListener('click', (e) => {
      const pic = e.target.closest('.rec-pic'), p = pic && trial.pages[pic.closest('li').dataset.i];
      if (p) large = openPage(trial, p, where(p));
      else if (e.target.closest('#recStop')) { trial.stop(); e.target.closest('#recStop').disabled = true; }
      else if (e.target.closest('#recCopyLog')) copy($('#recLog pre', el).textContent, '기록을');
    });

    q('#recNote').addEventListener('input', (e) => { draft.note = e.target.value; keep(); });
    q('#recReread').addEventListener('change', (e) => { draft.reread = e.target.checked; keep(); });
    q('#recPut').addEventListener('click', publish);
    q('#recOther')?.addEventListener('click', async () => { await ctx.api.publishDetect({ values: { minChart: 12 }, script: '', note: '다른 관리자가 올린 규칙', reread: false }, (await ctx.api.getDetect())?.rev || 0); toast('다른 관리자가 규칙을 올렸어요. 이 페이지는 아직 몰라요.'); });
    const show = (id) => { q(id).scrollIntoView({ behavior: 'smooth' }); };
    q('#recDrop').addEventListener('click', () => put(now(), '지금 앱의 규칙을', '초안을 버릴까요?'));
    q('#recToTry').addEventListener('click', () => { show('#recTry'); if (files.length) run(); else q('#recPdf').focus({ preventScroll: true }); });
    q('#recToPut').addEventListener('click', () => { show('#recPublish'); q('#recNote').focus({ preventScroll: true }); });
    fill();
    $$('.rec-group', el).forEach((g) => { g.open = !!$('.rec-num.on', g); });
  }

  const wrongNumbers = () => list.filter((v) => draft.numbers[v.name] !== undefined && problem(v, draft.numbers[v.name]));
  /** Why the draft can neither be tried nor published, or ''. */
  function unfit() {
    const numbers = wrongNumbers();
    return numbers.length ? `숫자를 고쳐 주세요: ${numbers.map((v) => labelOf(v.name)).join(', ')}` : wrong ? `규칙 코드를 고쳐 주세요${wrong.line ? ` (${wrong.line}번째 줄)` : ''}` : '';
  }
  function keep() { kept = differs() || unfit() || draft.note ? store.set(draft) : (store.clear(), true); }
  function edited() { keep(); drawState(); }
  function check() {
    wrong = engine.check({ values: {}, script: draft.script });
    const mark = wrong ? draft.script.split('\n').findIndex((x) => x.startsWith('```')) : -1; // what an AI puts around code gets copied with it
    if (mark >= 0) wrong = { line: mark + 1, message: '``` 줄은 코드가 아니에요. 지워 주세요.' };
  }
  function reset(names) {
    names.forEach((name) => { delete draft.numbers[name]; });
    list.forEach((v) => { if (names.includes(v.name)) q(`#n-${v.name}`).value = v.initial; });
    edited();
  }
  /** Other rules into the editor. */
  async function put(next, what, title = '편집기의 초안을 바꿀까요?') {
    if (!engine) { toast('인식 프로그램을 불러온 다음에 할 수 있어요.', 'err'); return; }
    const mine = keyOf(rules());
    if ((unfit() || (mine !== keyOf(now()) && mine !== keyOf({ ...NOTHING, ...next }))) && !await dialog({ title, body: '지금 초안의 숫자와 규칙 코드는 사라져요.', ok: '바꾸기' })) return;
    if (!alive) return;
    draft = draftOf({ ...NOTHING, ...next, rev: rev() });
    fill();
    keep();
    if (differs()) q('#recPublish').scrollIntoView({ behavior: 'smooth' });
    toast(differs() ? `${what} 편집기에 넣었어요. 올릴 때까지 앱은 그대로예요.` : '편집기에 지금 앱의 규칙이 들어 있어요.');
  }
  /** The draft into the fields. */
  function fill() {
    list.forEach((v) => { q(`#n-${v.name}`).value = draft.numbers[v.name] ?? v.initial; });
    q('#recCode').value = draft.script;
    q('#recNote').value = draft.note;
    q('#recReread').checked = draft.reread;
    q('#recSaid').textContent = '';
    check();
    lines();
    drawState();
  }
  function lines() {
    const n = q('#recCode').value.split('\n').length, code = q('#recCode');
    code.rows = Math.min(Math.max(n + 1, 8), 24);
    q('.rec-code pre').innerHTML = Array.from({ length: n }, (_, i) => (i + 1 === wrong?.line ? `<b>${i + 1}</b>` : i + 1)).join('\n');
    q('.rec-code pre').scrollTop = code.scrollTop;
  }
  function toLine(n) {
    const code = q('#recCode'), before = code.value.split('\n').slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0), end = code.value.indexOf('\n', before);
    code.focus();
    code.setSelectionRange(before, end < 0 ? code.value.length : end);
    code.scrollTop = Math.max(0, n - 5) * parseFloat(getComputedStyle(code).lineHeight);
  }

  /** Everything that says how the draft stands. The fields themselves are left alone: somebody is typing there. */
  function drawState() {
    const mine = rules(), was = now(), bad = unfit(), moves = moved(was, mine, list), script = mine.script !== was.script;
    for (const v of list) {
      const row = q(`#n-${v.name}`).closest('.rec-num'), text = draft.numbers[v.name] ?? v.initial, problemIs = problem(v, text), on = !!problemIs || Number(text) !== v.initial, app = was.values[v.name] ?? v.initial;
      row.classList.toggle('on', on);
      $('input', row).setAttribute('aria-invalid', String(!!problemIs));
      $('.rec-bad', row).textContent = problemIs;
      $('.rec-now', row).textContent = Number(text) !== app ? ` · 지금 앱 ${app}` : '';
      $('.btn-text', row).hidden = !on;
    }
    $$('.rec-group', el).forEach((g) => {
      const n = $$('.rec-num.on', g).length, no = $$('[aria-invalid="true"]', g).length, says = $('summary span', g);
      says.textContent = no ? `고칠 것 ${no}개` : n ? `${n}개 바꿈` : '';
      says.classList.toggle('rec-bad', no > 0);
    });
    q('#recAll').hidden = !$('.rec-num.on', el);

    const says = q('#recCodeSays'), size = `${num(linesOf(draft.script))}줄 · ${num(draft.script.length)} / ${num(MAX_SCRIPT)}자`;
    says.className = wrong ? 'rec-bad' : '';
    says.innerHTML = (wrong ? html`${lineOf(wrong)}${wrong.line ? html` <button type="button" class="btn btn-text">그 줄로 가기</button>` : ''}` : mine.script ? html`쓸 수 있는 코드예요 · ${size}` : html`규칙 코드가 없어요`).s;
    lines();

    q('#recGo').disabled = !files.length || !!bad;
    q('#recGo').textContent = trial ? '다시 시험하기' : '시험하기';
    q('#recFiles').textContent = files.length ? `고른 도안: ${from || (files.length > 3 ? `${files.slice(0, 2).map((f) => f.name).join(', ')} 외 ${files.length - 2}개` : files.map((f) => f.name).join(', '))}${bad ? ` · ${bad}` : ''}` : '';
    old();

    const same = !bad && !moves.length && !script;
    q('#recChanges').innerHTML = html`${draft.base !== rev() && !same ? html`<p class="rec-note">이 초안을 만든 뒤에 다른 규칙이 올라왔어요. 지금 앱은 ${rev()}번 규칙을 써요. 아래는 그것과 다른 점이에요.</p>` : ''}
      ${same ? html`<p>편집기의 규칙이 지금 앱이 쓰는 규칙과 같아요. 숫자나 규칙 코드를 바꾸면 여기에 다른 점이 나와요.</p>` : changes(was, mine, list)}`.s;
    q('#recPut').disabled = saving || !!bad || same;
    q('#recWhy').textContent = bad || (same ? '바뀐 것이 없어요.' : '');
    q('#recBar').hidden = same;
    q('#recBar span').textContent = bad || `${[moves.length && `숫자 ${moves.length}개`, script && '규칙 코드'].filter(Boolean).join(', ')}가 지금 앱과 달라요. ${kept ? '올리기 전까지 앱은 쓰지 않아요.' : '이 브라우저에 저장하지 못하고 있어요.'}`;
  }

  // ---------- the trial ----------
  const where = ({ file, page }) => `${trial.files[file].name} · ${page + 1}쪽`;
  /** Pages in short, by file: a.pdf 1–3, 7쪽. */
  const pagesOf = (pages) => trial.files.map((f, i) => [f.name, pages.filter((p) => p.file === i).map((p) => p.page + 1)]).filter(([, n]) => n.length).map(([name, n]) => `${name} ${ranges(n)}쪽`).join(' · ');
  // pictures only where somebody looks: a hundred of them would be more memory than a phone has
  const looks = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    const canvas = $('canvas', target);
    target.classList.toggle('near', isIntersecting);
    if (!isIntersecting) { canvas.width = canvas.height = 0; return; }
    const t = trial;
    paint(t, t.pages[target.dataset.i], canvas, Math.min(1400, target.firstElementChild.clientWidth * devicePixelRatio))
      .then(() => { if (!target.classList.contains('near')) canvas.width = canvas.height = 0; }, () => {});
  }), { rootMargin: '500px' });

  function choose(next, name = '') {
    if (!next.length) return;
    [files, from] = [next, name];
    drawState();
    if (!q('#recGo').disabled) run();
  }
  function run() {
    check();
    if (unfit()) { drawState(); return; }
    trial?.close();
    looks.disconnect();
    shown = 0;
    q('#recTrial').innerHTML = html`<div id="recRun"><progress max="1" value="0" aria-label="시험"></progress><p><span></span><button type="button" class="btn btn-tertiary btn-sm" id="recStop">멈추기</button></p></div>
      <p class="rec-note" id="recOld" hidden>시험한 뒤에 규칙이 바뀌었어요. 아래는 바뀌기 전의 결과예요. 다시 시험해 주세요.</p>
      <div id="recRes"><p class="rec-sum" role="status"></p><div id="recNotes"></div>
        <p class="rec-key" hidden><span><i class="k-new"></i>새로 읽은 곳</span><span><i class="k-gone"></i>이제 안 읽는 곳</span><span><i class="k-moved"></i>자리가 옮겨진 단</span><span><i class="k-cells"></i>코 수만 다른 단</span><span><i class="k-same"></i>그대로</span></p>
        <ol class="rec-pages"></ol>
        <details class="rec-more" id="recSame" hidden><summary></summary><ol class="rec-pages"></ol></details>
        <details class="rec-more" id="recLog" hidden><summary></summary><div class="btn-row"><button type="button" class="btn btn-tertiary btn-sm" id="recCopyLog">기록 복사</button></div><pre tabindex="0" aria-label="규칙 코드가 남긴 기록"></pre></details></div>`.s;
    const t = trial = startTrial({ engine: engineAside(), assets: pdfiumAt(), files, now: now(), draft: rules(), tell: (x) => { if (alive && x === trial) drawTrial(); } });
    t.done.then(() => {
      if (!alive || t !== trial || t.pages.every((p) => p.error)) return; // nothing was read: that is no trial
      draft.tried = { key: keyOf(t.draft), against: keyOf(t.now), text: `${t.stopped ? '중간에 멈췄어요. ' : ''}${result(sumUp(t.pages))}` };
      keep();
    });
    drawState();
  }
  function card(p, i) {
    const li = document.createElement('li'), same = p.charts.filter((c) => c.state === 'same').map((c) => c.n);
    li.dataset.i = i;
    li.innerHTML = html`<button type="button" class="rec-pic" aria-label="${where(p)} 크게 보기">${sheet(p)}</button>
      <div><h3>${where(p)}</h3>${p.charts.length ? html`<ul>${p.charts.filter((c) => c.state !== 'same').map((c) => html`<li><b>차트 ${c.n}</b>${told(c).map((x) => html`<span>${x}</span>`)}</li>`)}
        ${p.changed ? (same.length ? html`<li>그대로인 차트: ${ranges(same)}</li>` : '') : p.charts.map((c) => html`<li>차트 ${c.n}: ${measure(c.draft)}</li>`)}</ul>` : html`<p>차트를 찾지 못했어요.</p>`}</div>`.s;
    return li;
  }
  function drawTrial() {
    const t = trial, { files: fs, pages } = t, at = fs.findIndex((f) => !f.error && !(f.pages && f.read === f.pages)), f = fs[at], sum = sumUp(pages);
    q('#recRun').hidden = !t.running;
    q('#recRun progress').value = progress(t);
    if (f) q('#recRun span').textContent = t.stopped ? '읽던 쪽까지 마치고 멈출게요' : `${fs.length > 1 ? `도안 ${at + 1} / ${fs.length} · ` : ''}${f.pages ? `${num(f.read + 1)} / ${num(f.pages)}쪽` : '여는 중'} · ${f.name}${sum.changed ? ` · 달라진 쪽 ${num(sum.changed)}개` : ''}`;
    const [changed, alike] = $$('.rec-pages', q('#recTrial'));
    for (; shown < pages.length; shown++) {
      const p = pages[shown];
      if (p.error) continue;
      const li = card(p, shown);
      (p.changed ? changed : alike).append(li);
      looks.observe(li);
    }
    q('.rec-key').hidden = !sum.changed;
    q('#recSame').hidden = sum.pages === sum.changed;
    q('#recSame summary').textContent = `똑같이 읽은 쪽 ${num(sum.pages - sum.changed)}개`;
    const logs = pages.filter((p) => p.draft?.log.length);
    q('#recLog').hidden = !logs.length;
    q('#recLog summary').textContent = `규칙 코드가 남긴 기록(log) · 쪽 ${num(logs.length)}개`;
    if (t.running) return;
    // the end
    const alikeOnes = (all, why) => { const by = new Map(); all.forEach((x) => { const e = why(x); if (e) by.set(e, [...(by.get(e) || []), x]); }); return [...by]; };
    const lost = alikeOnes(fs, (x) => x.error && broken(x.error)), stops = alikeOnes(pages, (p) => (p.error ? broken(p.error) : p.draft.error && `규칙 코드가 멈춰서 숫자만으로 읽었어요. ${lineOf(p.draft.error)}`));
    const unseen = moved(t.now, t.draft, list).filter((x) => ASKED.includes(x.name)).map((x) => labelOf(x.name));
    q('#recNotes').innerHTML = html`${lost.map(([e, all]) => html`<p class="rec-bad">${all.map((x) => x.name).join(', ')}: ${e}</p>`)}${stops.map(([e, all]) => html`<p class="rec-bad">${pagesOf(all)}: ${e}</p>`)}${unseen.length ? html`<p class="rec-note">${unseen.join(', ')}: 앱에서 사용자가 직접 다시 읽을 때만 써서 이 시험에는 나타나지 않아요.</p>` : ''}`.s;
    q('.rec-sum').textContent = `${t.stopped ? '중간에 멈췄어요. ' : ''}${result(sum)}`;
    q('#recLog pre').textContent = logs.map((p) => `[${where(p)}]\n${p.draft.log.join('\n')}`).join('\n\n');
  }
  /** Whether the results are still about what stands in the editor and what the apps use. */
  function old() {
    if (!trial) return;
    const is = keyOf(trial.draft) !== keyOf(rules()) || keyOf(trial.now) !== keyOf(now());
    q('#recOld').hidden = !is;
    q('#recRes').classList.toggle('old', is);
  }

  // ---------- publishing ----------
  async function publish() {
    check();
    const mine = rules(), was = now();
    if (saving || unfit() || !differs()) { drawState(); return; }
    const { tried, note, reread } = draft, fits = tried?.key === keyOf(mine), fresh = fits && tried.against === keyOf(was);
    const ok = await dialog({ title: '이 규칙을 앱에 올릴까요?', ok: fresh ? '올리기' : '시험 없이 올리기', body: html`<div class="rec-ask">
      ${changes(was, mine, list)}
      <p>${fresh ? html`<b>이대로 시험했어요.</b> ${tried.text}` : fits ? html`<b>시험한 뒤에 앱이 쓰는 규칙이 바뀌었어요.</b> 그때 결과: ${tried.text}` : html`<b>이대로는 아직 시험하지 않았어요.</b> 잘못된 규칙은 모든 사용자의 도안을 잘못 읽게 할 수 있어요.`}</p>
      <p>앱 1.4.3부터와 웹앱에 바로 전해져요. ${reread ? '이미 저장된 도안도 다음에 열 때 다시 읽어요.' : '새로 읽는 도안부터 써요.'}</p></div>` });
    if (!ok || !alive || saving) return;
    saving = true;
    drawState();
    let said = '';
    try {
      const n = await ctx.api.publishDetect({ ...mine, note: note.trim(), reread }, rev());
      if (alive) toast(`${ctx.preview ? '미리보기에서만 ' : ''}${n}번 규칙을 올렸어요`);
    } catch (e) {
      said = e.code === 'changed' ? '그 사이에 다른 규칙이 올라왔어요. 아무것도 올리지 않았고 초안은 그대로예요. 위에 있는 다른 점을 확인한 다음 다시 올려 주세요.'
        : e.code === 'permission-denied' ? '올릴 권한이 없어요. 관리자 계정으로 다시 로그인한 다음 올려 주세요. 초안은 그대로예요.'
          : `올리지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요. (${e.code || e.message})`;
    }
    // what is stored now decides, also when the answer to a publication that went through was lost
    await refresh().catch(() => {});
    if (!alive) return;
    saving = false;
    if (!differs()) {
      if (said) toast('이 규칙은 이미 앱에 올라가 있어요');
      draft = draftOf({ ...now(), rev: rev() });
      said = '';
    }
    fill();
    keep();
    q('#recSaid').innerHTML = said ? html`<p class="rec-bad">${said}</p>`.s : '';
  }

  return { cleanup() { alive = false; clearTimeout(checking); looks.disconnect(); large?.close(); trial?.close(); } };
}
